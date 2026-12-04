#!/usr/bin/env tsx
/**
 * Local PostgreSQL helper for development.
 * Downloads portable PostgreSQL binaries on first run, initialises a local
 * data cluster in .pgdata and starts/stops it. Production uses a managed
 * PostgreSQL (Supabase/Neon) via DATABASE_URL instead.
 *
 * Usage: tsx scripts/pg.ts <init|start|stop|status>
 */
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const binRoot = path.join(root, '.pgbin');
const extractDir = path.join(binRoot, 'extract');
const dataDir = path.join(root, '.pgdata');
const logFile = path.join(dataDir, 'server.log');
const PORT = 55432;
const DB_NAME = 'turtkul_setka';
const PG_VERSION = '17.5';
const ZIP_URL = `https://get.enterprisedb.com/postgresql/postgresql-${PG_VERSION}-1-windows-x64-binaries.zip`;
const zipFile = path.join(binRoot, 'pg.zip');

function findBinDir(): string | null {
  const candidates = [
    path.join(extractDir, 'pgsql', 'bin'),
    path.join(extractDir, 'bin'),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'pg_ctl.exe')) || fs.existsSync(path.join(dir, 'pg_ctl'))) return dir;
  }
  if (fs.existsSync(extractDir)) {
    const stack = [extractDir];
    while (stack.length) {
      const current = stack.pop()!;
      for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
        const full = path.join(current, entry.name);
        if (entry.isDirectory()) stack.push(full);
        else if (entry.name === 'pg_ctl.exe' || entry.name === 'pg_ctl') return current;
      }
    }
  }
  return null;
}

function run(exe: string, args: string[], silent = false): Promise<number> {
  return new Promise((resolve, reject) => {
    const child = spawn(exe, args, {
      stdio: silent ? 'ignore' : 'inherit',
      windowsHide: true,
    });
    child.on('error', reject);
    child.on('exit', (code) => resolve(code ?? 0));
  });
}

function download(url: string, destination: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(destination);
    const request = (currentUrl: string, redirects = 0) => {
      https
        .get(currentUrl, (res) => {
          if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            res.resume();
            if (redirects > 5) return reject(new Error('Too many redirects'));
            return request(res.headers.location, redirects + 1);
          }
          if (res.statusCode !== 200) {
            res.resume();
            return reject(new Error(`Download failed with HTTP ${res.statusCode}`));
          }
          const total = Number(res.headers['content-length'] ?? 0);
          let received = 0;
          res.on('data', (chunk: Buffer) => {
            received += chunk.length;
            if (total) process.stdout.write(`\rDownloading PostgreSQL… ${Math.round((received / total) * 100)}%   `);
          });
          res.pipe(file);
          file.on('finish', () => {
            file.close();
            process.stdout.write('\n');
            resolve();
          });
        })
        .on('error', (err) => {
          fs.rmSync(destination, { force: true });
          reject(err);
        });
    };
    request(url);
  });
}

async function ensureBinaries(): Promise<string> {
  let bin = findBinDir();
  if (bin) return bin;

  fs.mkdirSync(binRoot, { recursive: true });
  if (!fs.existsSync(zipFile)) {
    console.log(`PostgreSQL binaries not found, downloading ${PG_VERSION} (~320 MB)…`);
    await download(ZIP_URL, zipFile);
  }
  console.log('Extracting PostgreSQL binaries…');
  fs.mkdirSync(extractDir, { recursive: true });
  const tar = spawnSync('tar', ['-xf', zipFile, '-C', extractDir], { stdio: 'inherit' });
  if (tar.status !== 0) throw new Error('Failed to extract PostgreSQL archive');
  bin = findBinDir();
  if (!bin) throw new Error('PostgreSQL binaries could not be located after extraction');
  console.log(`PostgreSQL binaries ready at ${bin}`);
  return bin;
}

async function isReady(bin: string): Promise<boolean> {
  const code = await run(path.join(bin, 'pg_isready.exe'), ['-h', '127.0.0.1', '-p', String(PORT), '-U', 'postgres'], true);
  return code === 0;
}

async function status(bin: string): Promise<boolean> {
  const code = await run(path.join(bin, 'pg_ctl.exe'), ['-D', dataDir, 'status'], true);
  const ok = code === 0;
  console.log(ok ? `PostgreSQL is running on 127.0.0.1:${PORT}` : 'PostgreSQL is not running');
  return ok;
}

async function init(): Promise<void> {
  const bin = await ensureBinaries();
  if (!fs.existsSync(path.join(dataDir, 'PG_VERSION'))) {
    fs.mkdirSync(dataDir, { recursive: true });
    console.log('Initialising local PostgreSQL cluster…');
    const code = await run(path.join(bin, 'initdb.exe'), [
      '-D', dataDir, '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--locale=C',
    ]);
    if (code !== 0) throw new Error('initdb failed');
  }
  await start();
  console.log('Ready. Database URL: postgresql://postgres@127.0.0.1:55432/' + DB_NAME);
}

async function start(): Promise<void> {
  const bin = await ensureBinaries();
  if (await isReady(bin)) {
    console.log(`PostgreSQL already running on 127.0.0.1:${PORT}`);
  } else {
    if (!fs.existsSync(path.join(dataDir, 'PG_VERSION'))) {
      return init();
    }
    console.log('Starting PostgreSQL…');
    const code = await run(path.join(bin, 'pg_ctl.exe'), [
      '-D', dataDir, '-l', logFile, '-o', `-p ${PORT} -c listen_addresses=127.0.0.1`, 'start', '-w', '-t', '60',
    ]);
    if (code !== 0) throw new Error('pg_ctl start failed — see .pgdata/server.log');
  }
  // Create the application database when missing.
  const exists = spawnSync(path.join(bin, 'psql.exe'), [
    '-h', '127.0.0.1', '-p', String(PORT), '-U', 'postgres', '-d', 'postgres',
    '-tAc', `SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'`,
  ], { encoding: 'utf8' });
  if ((exists.stdout ?? '').trim() !== '1') {
    console.log(`Creating database "${DB_NAME}"…`);
    const created = await run(path.join(bin, 'createdb.exe'), [
      '-h', '127.0.0.1', '-p', String(PORT), '-U', 'postgres', DB_NAME,
    ]);
    if (created !== 0) throw new Error('createdb failed');
  }
  console.log(`PostgreSQL is ready at 127.0.0.1:${PORT}`);
}

async function stop(): Promise<void> {
  const bin = findBinDir();
  if (!bin) return console.log('PostgreSQL binaries not installed.');
  const code = await run(path.join(bin, 'pg_ctl.exe'), ['-D', dataDir, 'stop', '-m', 'fast'], true);
  console.log(code === 0 ? 'PostgreSQL stopped.' : 'PostgreSQL is not running.');
}

const command = process.argv[2] ?? 'start';

try {
  if (command === 'init') await init();
  else if (command === 'start') await start();
  else if (command === 'stop') await stop();
  else if (command === 'status') {
    const bin = findBinDir();
    if (bin) await status(bin);
    else console.log('PostgreSQL binaries not installed.');
  } else {
    console.log('Usage: tsx scripts/pg.ts <init|start|stop|status>');
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
