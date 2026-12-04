import app from './app.js';
import { prisma } from './config/prisma.js';
import { env } from './config/env.js';
import { ensureSettings } from './services/settings.service.js';

async function bootstrap() {
  try {
    await prisma.$connect();
    await ensureSettings();
    console.log('✅ Database connected');
  } catch (error) {
    console.error('❌ Could not connect to the database. Check DATABASE_URL.', error);
    process.exit(1);
  }

  const server = app.listen(env.PORT, () => {
    console.log(`🚀 TURTKUL SETKA UZ API running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = async (signal: string) => {
    console.log(`\n${signal} received, shutting down…`);
    server.close(async () => {
      await prisma.$disconnect().catch(() => undefined);
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

void bootstrap();
