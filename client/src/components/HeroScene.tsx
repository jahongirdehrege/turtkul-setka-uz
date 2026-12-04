import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

const ACCENT = '#e08a4b';

function MeshWave({ animate, segments }: { animate: boolean; segments: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const geometryRef = useRef<THREE.PlaneGeometry>(null);

  const base = useMemo(() => {
    const geo = new THREE.PlaneGeometry(4.8, 4.8, segments, segments);
    const array = new Float32Array(geo.attributes.position.array as ArrayLike<number>);
    geo.dispose();
    return array;
  }, [segments]);

  useFrame((state) => {
    const geometry = geometryRef.current;
    if (!geometry) return;
    const time = state.clock.elapsedTime;
    const positions = geometry.attributes.position as THREE.BufferAttribute;

    if (animate) {
      for (let i = 0; i < positions.count; i += 1) {
        const x = base[i * 3];
        const y = base[i * 3 + 1];
        const distance = Math.sqrt(x * x + y * y);
        positions.setZ(
          i,
          Math.sin(distance * 1.35 - time * 1.05) * 0.32 +
            Math.cos(x * 0.9 + time * 0.65) * 0.12 +
            Math.sin(y * 1.6 - time * 0.45) * 0.08,
        );
      }
      positions.needsUpdate = true;
      geometry.computeVertexNormals();
    }

    if (meshRef.current) {
      meshRef.current.rotation.z = Math.sin(time * 0.14) * 0.1;
      meshRef.current.rotation.x = -1.02 + Math.sin(time * 0.18) * 0.05;
      meshRef.current.rotation.y = Math.sin(time * 0.1) * 0.12;
    }
  });

  return (
    <group>
      <mesh ref={meshRef} rotation={[-1.02, 0, 0]}>
        <planeGeometry ref={geometryRef} args={[4.8, 4.8, segments, segments]} />
        <meshBasicMaterial color={ACCENT} wireframe transparent opacity={0.5} />
      </mesh>
      <mesh rotation={[Math.PI / 2.35, 0.2, 0]}>
        <torusGeometry args={[2.55, 0.008, 6, 140]} />
        <meshBasicMaterial color="#f2b37e" transparent opacity={0.45} />
      </mesh>
      <mesh rotation={[Math.PI / 1.85, -0.35, 0.4]}>
        <torusGeometry args={[3.05, 0.005, 6, 140]} />
        <meshBasicMaterial color="#8ea6b8" transparent opacity={0.28} />
      </mesh>
      <mesh position={[0, 2.1, 0]}>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshBasicMaterial color="#f2b37e" />
      </mesh>
    </group>
  );
}

export function HeroScene({ className = '' }: { className?: string }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [segments, setSegments] = useState(56);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => setReduced(motionQuery.matches);
    onMotion();
    motionQuery.addEventListener('change', onMotion);
    setSegments(window.innerWidth < 768 ? 34 : 56);

    const element = wrapperRef.current;
    if (!element || typeof IntersectionObserver === 'undefined') {
      return () => motionQuery.removeEventListener('change', onMotion);
    }
    const observer = new IntersectionObserver(
      (entries) => setActive(entries[0]?.isIntersecting ?? true),
      { rootMargin: '120px' },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      motionQuery.removeEventListener('change', onMotion);
    };
  }, []);

  return (
    <div ref={wrapperRef} className={`hero-scene ${className}`} aria-hidden="true">
      <div className="hero-scene__glow" />
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 5.6], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        frameloop={active ? 'always' : 'never'}
      >
        <MeshWave animate={!reduced} segments={segments} />
      </Canvas>
      <div className="hero-scene__grid" />
      <div className="hero-scene__tag hero-scene__tag--top">
        <span />
        MESH / 3D
      </div>
      <div className="hero-scene__tag hero-scene__tag--bottom">To‘rtko‘l · 42°N 61°E</div>
    </div>
  );
}
