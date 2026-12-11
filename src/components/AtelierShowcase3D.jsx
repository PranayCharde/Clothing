import React, { Component, Suspense, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float } from '@react-three/drei/core/Float';
import { Sparkles } from '@react-three/drei/core/Sparkles';
import { useGLTF } from '@react-three/drei';
import { PresentationControls } from '@react-three/drei/web/PresentationControls';
import { useReducedMotion } from 'framer-motion';

class ModelErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function ScrollCameraRig({ scrollProgress, reduced }) {
  const { camera } = useThree();
  useFrame(() => {
    if (reduced) return;
    const p = scrollProgress?.get?.() ?? 0.5;
    // Smooth scroll-driven camera orbit & gentle zoom-in
    const targetX = (p - 0.5) * 1.15;
    const targetY = (0.5 - p) * 0.45;
    const targetZ = 4.25 - Math.sin(p * Math.PI) * 0.55;
    camera.position.x += (targetX - camera.position.x) * 0.06;
    camera.position.y += (targetY - camera.position.y) * 0.06;
    camera.position.z += (targetZ - camera.position.z) * 0.06;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

function GlbJewel({ url, reduced }) {
  const { scene } = useGLTF(url);
  const ref = useRef();
  useFrame((_, delta) => {
    if (ref.current && !reduced) ref.current.rotation.y += delta * 0.22;
  });
  return <primitive ref={ref} object={scene} scale={1.35} />;
}

function KundanPendant({ reduced }) {
  const group = useRef();
  useFrame((state, delta) => {
    if (!group.current || reduced) return;
    group.current.rotation.y += delta * 0.22;
    group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.4) * 0.06;
  });

  const haloPearls = Array.from({ length: 14 }, (_, i) => {
    const angle = (i / 14) * Math.PI * 2;
    return [Math.cos(angle) * 0.88, Math.sin(angle) * 0.88, 0];
  });

  return (
    <group ref={group} position={[0, 0.14, 0]} scale={0.94}>
      <mesh>
        <torusGeometry args={[0.88, 0.075, 24, 96]} />
        <meshPhysicalMaterial color="#dbb767" metalness={0.78} roughness={0.18} clearcoat={0.9} />
      </mesh>
      <mesh>
        <torusGeometry args={[0.62, 0.03, 16, 72]} />
        <meshStandardMaterial color="#f5e3ba" metalness={0.9} roughness={0.2} />
      </mesh>
      {haloPearls.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[idx % 2 === 0 ? 0.07 : 0.048, 18, 18]} />
          <meshPhysicalMaterial color="#fffaf0" roughness={0.14} clearcoat={1} />
        </mesh>
      ))}
      <mesh rotation={[0, 0, Math.PI / 4]}>
        <octahedronGeometry args={[0.38, 0]} />
        <meshPhysicalMaterial color="#9e2f38" metalness={0.18} roughness={0.08} clearcoat={1} transmission={0.15} />
      </mesh>
      <mesh position={[0, -1.08, 0]}>
        <sphereGeometry args={[0.11, 22, 22]} />
        <meshPhysicalMaterial color="#fff8eb" roughness={0.12} clearcoat={1} />
      </mesh>
    </group>
  );
}

function TempleJhumka({ reduced }) {
  const group = useRef();
  useFrame((state, delta) => {
    if (!group.current || reduced) return;
    group.current.rotation.y += delta * 0.25;
    group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.07;
  });

  const drops = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2;
    return [Math.cos(angle) * 0.72, -0.45, Math.sin(angle) * 0.72];
  });

  return (
    <group ref={group} position={[0, 0.12, 0]} scale={1.1}>
      <mesh position={[0, 0.65, 0]}>
        <octahedronGeometry args={[0.24, 0]} />
        <meshPhysicalMaterial color="#dbb767" metalness={0.75} roughness={0.2} clearcoat={0.85} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.22, 0.74, 0.85, 32, 1, true]} />
        <meshPhysicalMaterial color="#d4ad5c" metalness={0.8} roughness={0.22} side={2} clearcoat={0.75} />
      </mesh>
      <mesh position={[0, -0.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.72, 0.045, 16, 72]} />
        <meshStandardMaterial color="#f5e3ba" metalness={0.92} roughness={0.18} />
      </mesh>
      {drops.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[0.075, 18, 18]} />
          <meshPhysicalMaterial color="#fff9ef" roughness={0.14} clearcoat={1} />
        </mesh>
      ))}
    </group>
  );
}

function ZariMedallion({ reduced }) {
  const group = useRef();
  useFrame((_, delta) => {
    if (!group.current || reduced) return;
    group.current.rotation.y += delta * 0.2;
  });

  return (
    <group ref={group} scale={1.05}>
      <mesh>
        <torusKnotGeometry args={[0.62, 0.11, 128, 24, 2, 3]} />
        <meshPhysicalMaterial color="#d8b263" metalness={0.82} roughness={0.2} clearcoat={0.85} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.24, 24, 24]} />
        <meshPhysicalMaterial color="#3c6e57" metalness={0.15} roughness={0.1} clearcoat={1} />
      </mesh>
    </group>
  );
}

const GLB_PATHS = ['/models/pendant.glb', '/models/jhumka.glb', '/models/medallion.glb'];
const ENABLE_GLB = import.meta.env.VITE_ENABLE_GLB_MODELS === 'true';

export default function AtelierShowcase3D({ activeIndex = 0, scrollProgress }) {
  const reduced = useReducedMotion();
  const fallbackMesh =
    activeIndex === 0 ? <KundanPendant reduced={reduced} /> :
    activeIndex === 1 ? <TempleJhumka reduced={reduced} /> :
    <ZariMedallion reduced={reduced} />;

  return (
    <div className="atelier-canvas-wrap" aria-label="Interactive 3D heirloom showcase" role="img">
      <Canvas
        dpr={[1, 1.4]}
        frameloop={reduced ? 'demand' : 'always'}
        camera={{ position: [0, 0, 4.1], fov: 36 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      >
        <ScrollCameraRig scrollProgress={scrollProgress} reduced={reduced} />
        <ambientLight intensity={1.6} />
        <hemisphereLight args={['#fff6e3', '#8a6948', 1.1]} />
        <directionalLight position={[3, 4, 5]} intensity={3.5} color="#fff1d2" />
        <pointLight position={[-3, -2, 2]} intensity={18} color="#dfae7f" distance={8} />
        {!reduced && <Sparkles count={22} scale={3.6} size={2.2} speed={0.25} color="#d6b472" />}
        <PresentationControls global snap={{ mass: 2, tension: 140 }} rotation={[0, 0, 0]} polar={[-0.6, 0.6]} azimuth={[-0.8, 0.8]}>
          <Float speed={reduced ? 0 : 1.2} rotationIntensity={reduced ? 0 : 0.1} floatIntensity={reduced ? 0 : 0.25}>
            {ENABLE_GLB ? (
              <ModelErrorBoundary key={activeIndex} fallback={fallbackMesh}>
                <Suspense fallback={fallbackMesh}>
                  <GlbJewel url={GLB_PATHS[activeIndex]} reduced={reduced} />
                </Suspense>
              </ModelErrorBoundary>
            ) : fallbackMesh}
          </Float>
        </PresentationControls>
      </Canvas>
      <span className="atelier-drag-hint"><i /> DRAG TO INSPECT · SCROLL CAMERA</span>
    </div>
  );
}
