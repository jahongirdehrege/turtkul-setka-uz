import { Canvas, useFrame } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type MutableRefObject } from 'react';
import * as THREE from 'three';

const ACCENT = '#e08a4b';
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

interface DragState {
  x: number;
  y: number;
  dragging: boolean;
  lastX: number;
  lastY: number;
}

function MeshWave({
  animate,
  segments,
  dragRef,
}: {
  animate: boolean;
  segments: number;
  dragRef: MutableRefObject<DragState>;
}) {
  const groupRef = useRef<THREE.Group>(null);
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
    }

    if (meshRef.current) {
      meshRef.current.rotation.z = Math.sin(time * 0.14) * 0.1;
      meshRef.current.rotation.x = -1.02 + Math.sin(time * 0.18) * 0.05;
      meshRef.current.rotation.y = Math.sin(time * 0.1) * 0.12;
    }

    const drag = dragRef.current;
    if (!drag.dragging) {
      drag.x *= 0.982;
      drag.y *= 0.982;
    }
    const group = groupRef.current;
    if (group) {
      group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, drag.x, 0.09);
      group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, drag.y, 0.09);
      const targetScale = drag.dragging ? 1.045 : 1;
      const nextScale = THREE.MathUtils.lerp(group.scale.x, targetScale, 0.08);
      group.scale.setScalar(nextScale);
    }
  });

  return (
    <group ref={groupRef}>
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
  const dragRef = useRef<DragState>({ x: 0, y: 0, dragging: false, lastX: 0, lastY: 0 });
  const [active, setActive] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [segments, setSegments] = useState(48);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => setReduced(motionQuery.matches);
    onMotion();
    motionQuery.addEventListener('change', onMotion);
    setSegments(window.innerWidth < 768 ? 30 : 48);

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

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (reduced) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      const drag = dragRef.current;
      drag.dragging = true;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      event.currentTarget.classList.add('is-grabbing');
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        /* ignore */
      }
    },
    [reduced],
  );

  const onPointerMove = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.dragging) return;
    const dx = event.clientX - drag.lastX;
    const dy = event.clientY - drag.lastY;
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    drag.y = clamp(drag.y + dx * 0.007, -0.95, 0.95);
    drag.x = clamp(drag.x + dy * 0.005, -0.45, 0.45);
  }, []);

  const endDrag = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.dragging) return;
    drag.dragging = false;
    event.currentTarget.classList.remove('is-grabbing');
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }, []);

  return (
    <div
      ref={wrapperRef}
      className={`hero-scene ${className}`}
      aria-hidden="true"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
    >
      <div className="hero-scene__glow" />
      <Canvas
        dpr={[1, 1.6]}
        camera={{ position: [0, 0, 5.6], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        frameloop={active && !reduced ? 'always' : 'demand'}
      >
        <MeshWave animate={!reduced} segments={segments} dragRef={dragRef} />
      </Canvas>
      <div className="hero-scene__grid" />
      <div className="hero-scene__tag hero-scene__tag--top">
        <span />
        MESH / 3D
      </div>
      <div className="hero-scene__tag hero-scene__tag--bottom">To‘rtko‘l · 42°N 61°E</div>
      <span className="hero-scene__hint">DRAG</span>
    </div>
  );
}
