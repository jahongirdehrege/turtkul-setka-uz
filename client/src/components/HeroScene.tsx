import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import * as THREE from 'three';
import { useIntroReady } from '../utils/intro';

const ACCENT = '#e08a4b';
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;

  void main() {
    vec3 p = position;
    float dist = length(p.xy);
    float wave = sin(dist * 1.35 - uTime * 1.05) * 0.32
      + cos(p.x * 0.9 + uTime * 0.65) * 0.12
      + sin(p.y * 1.6 - uTime * 0.45) * 0.08;
    p.z += wave;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;

  void main() {
    gl_FragColor = vec4(uColor, uOpacity);
  }
`;

interface DragState {
  x: number;
  y: number;
  dragging: boolean;
  lastX: number;
  lastY: number;
}

interface SceneState {
  visible: boolean;
  scrolling: boolean;
  hidden: boolean;
  introReady: boolean;
}

/**
 * Lives inside the R3F canvas so it can request frames. It pauses rendering
 * while the loader/intro is running, while the page is scrolling, when the
 * scene is offscreen, and when the tab is hidden.
 */
function SceneActivity({
  targetRef,
  stateRef,
}: {
  targetRef: RefObject<HTMLDivElement>;
  stateRef: MutableRefObject<SceneState>;
}) {
  const introReady = useIntroReady();
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const element = targetRef.current;
    stateRef.current.introReady = introReady;
    if (introReady) invalidate();

    if (!element) return;

    let scrollTimer = 0;
    stateRef.current.hidden = document.hidden;

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries[0]?.isIntersecting ?? true;
              stateRef.current.visible = visible;
              if (visible) invalidate();
            },
            { rootMargin: '80px' },
          )
        : null;
    observer?.observe(element);

    const onScroll = () => {
      stateRef.current.scrolling = true;
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        stateRef.current.scrolling = false;
        invalidate();
      }, 140);
    };

    const onVisibility = () => {
      stateRef.current.hidden = document.hidden;
      if (!document.hidden) invalidate();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearTimeout(scrollTimer);
    };
  }, [introReady, invalidate, stateRef, targetRef]);

  return null;
}

function MeshWave({
  stateRef,
  reduced,
  dragRef,
  segments,
}: {
  stateRef: MutableRefObject<SceneState>;
  reduced: boolean;
  dragRef: MutableRefObject<DragState>;
  segments: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const timeRef = useRef(0);
  const invalidate = useThree((state) => state.invalidate);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(ACCENT) },
      uOpacity: { value: 0.5 },
    }),
    [],
  );

  useFrame((_, delta) => {
    const state = stateRef.current;
    if (reduced || !state.introReady || !state.visible || state.scrolling || state.hidden) return;

    const step = Math.min(delta, 0.05);
    timeRef.current = (timeRef.current + step) % 1000;
    const time = timeRef.current;

    if (materialRef.current) materialRef.current.uniforms.uTime.value = time;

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

    invalidate();
  });

  return (
    <group ref={groupRef}>
      <mesh ref={meshRef} rotation={[-1.02, 0, 0]}>
        <planeGeometry args={[4.8, 4.8, segments, segments]} />
        <shaderMaterial
          ref={materialRef}
          uniforms={uniforms}
          vertexShader={VERTEX_SHADER}
          fragmentShader={FRAGMENT_SHADER}
          wireframe
          transparent
          depthWrite={false}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2.35, 0.2, 0]}>
        <torusGeometry args={[2.55, 0.008, 6, 120]} />
        <meshBasicMaterial color="#f2b37e" transparent opacity={0.45} />
      </mesh>
      <mesh rotation={[Math.PI / 1.85, -0.35, 0.4]}>
        <torusGeometry args={[3.05, 0.005, 6, 120]} />
        <meshBasicMaterial color="#8ea6b8" transparent opacity={0.28} />
      </mesh>
      <mesh position={[0, 2.1, 0]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshBasicMaterial color="#f2b37e" />
      </mesh>
    </group>
  );
}

export function HeroScene({ className = '' }: { className?: string }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState>({ x: 0, y: 0, dragging: false, lastX: 0, lastY: 0 });
  const stateRef = useRef<SceneState>({ visible: true, scrolling: false, hidden: false, introReady: false });
  const [reduced, setReduced] = useState(false);
  const [dpr] = useState(() => (typeof window !== 'undefined' && window.innerWidth < 768 ? 1.15 : 1.35));
  const segments = useMemo(() => (typeof window !== 'undefined' && window.innerWidth < 768 ? 30 : 40), []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => setReduced(motionQuery.matches);
    onMotion();
    motionQuery.addEventListener('change', onMotion);
    return () => motionQuery.removeEventListener('change', onMotion);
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
        dpr={dpr}
        camera={{ position: [0, 0, 5.6], fov: 42 }}
        gl={{ antialias: false, alpha: true, powerPreference: 'high-performance', stencil: false }}
        frameloop="demand"
      >
        <SceneActivity targetRef={wrapperRef} stateRef={stateRef} />
        <MeshWave stateRef={stateRef} reduced={reduced} dragRef={dragRef} segments={segments} />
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
