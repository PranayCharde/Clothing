import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei/core/Float';
import { Sparkles } from '@react-three/drei/core/Sparkles';
import { PresentationControls } from '@react-three/drei/web/PresentationControls';
import { useReducedMotion } from 'framer-motion';

function HeirloomBangle({ reduced, scrollProgress }) {
  const group = useRef();
  useFrame((state) => {
    if (!group.current || reduced) return;
    const progress = scrollProgress?.get?.() || 0;
    const t = state.clock.elapsedTime;
    // Keep a flattering 3/4 front-facing showcase angle instead of spinning edge-on
    group.current.rotation.y = -0.35 + Math.sin(t * 0.42) * 0.24 + progress * 0.38;
    group.current.rotation.x = 0.32 + Math.cos(t * 0.32) * 0.08 + progress * 0.2;
    group.current.rotation.z = -0.18 + Math.sin(t * 0.28) * 0.05;
  });

  const pearls = Array.from({ length: 20 }, (_, index) => {
    const angle = (index / 20) * Math.PI * 2;
    return [Math.cos(angle) * 1.12, Math.sin(angle) * 1.12, 0];
  });

  return (
    <group ref={group} position={[0, 0.05, 0]} scale={0.76}>
      <mesh castShadow>
        <torusGeometry args={[1.08, 0.075, 28, 120]} />
        <meshPhysicalMaterial color="#d8b261" metalness={0.78} roughness={0.2} clearcoat={0.85} clearcoatRoughness={0.15} />
      </mesh>
      <mesh>
        <torusGeometry args={[0.98, 0.022, 16, 120]} />
        <meshStandardMaterial color="#f5e2b8" metalness={0.92} roughness={0.18} />
      </mesh>
      {pearls.map((position, index) => (
        <mesh key={index} position={position} castShadow>
          <sphereGeometry args={[index % 2 === 0 ? 0.068 : 0.046, 20, 20]} />
          <meshPhysicalMaterial color="#fffaf0" roughness={0.14} metalness={0.04} clearcoat={1} clearcoatRoughness={0.08} />
        </mesh>
      ))}
      <mesh position={[0, 1.15, 0.04]}>
        <sphereGeometry args={[0.095, 22, 22]} />
        <meshPhysicalMaterial color="#9e2f38" metalness={0.18} roughness={0.1} clearcoat={1} />
      </mesh>
    </group>
  );
}

function Scene({ reduced, scrollProgress }) {
  return (
    <>
      <ambientLight intensity={1.7} />
      <hemisphereLight args={['#fff6e3', '#8c6946', 1.1]} />
      <directionalLight position={[3, 4, 5]} intensity={3.4} color="#fff1d2" />
      <pointLight position={[-3, -1, 2]} intensity={18} color="#dfae7f" distance={8} />
      <pointLight position={[1, 3, -3]} intensity={12} color="#fff9f0" distance={7} />
      {!reduced && <Sparkles count={14} scale={3.2} size={1.8} speed={0.2} color="#e6c88a" />}
      <PresentationControls global snap={{ mass: 2, tension: 130 }} rotation={[0, 0, 0]} polar={[-0.45, 0.45]} azimuth={[-0.6, 0.6]}>
        <Float speed={reduced ? 0 : 1.05} rotationIntensity={reduced ? 0 : 0.06} floatIntensity={reduced ? 0 : 0.16}>
          <HeirloomBangle reduced={reduced} scrollProgress={scrollProgress} />
        </Float>
      </PresentationControls>
    </>
  );
}

export default function HeroJewellery({ scrollProgress }) {
  const reduced = useReducedMotion();
  return (
    <div className="hero-model" aria-label="Interactive 3D pearl and gold heirloom bangle" role="img">
      <Canvas dpr={[1, 1.35]} frameloop={reduced ? 'demand' : 'always'} camera={{ position: [0, 0, 4.6], fov: 36 }} gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}>
        <Scene reduced={reduced} scrollProgress={scrollProgress} />
      </Canvas>
      <span className="model-label"><i /> THE AAINA HEIRLOOM · DRAG TO TURN</span>
    </div>
  );
}
