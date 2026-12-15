import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, PresentationControls } from '@react-three/drei';
import * as THREE from 'three';

function createDrapeGeometry() {
  const across = 72;
  const length = 40;
  const positions = [];
  const colors = [];
  const indices = [];
  const wine = new THREE.Color('#74172c');
  const ruby = new THREE.Color('#c04a58');
  const zari = new THREE.Color('#d9b56e');
  for (let y = 0; y <= length; y += 1) {
    const v = y / length;
    for (let x = 0; x <= across; x += 1) {
      const u = x / across;
      const fold = Math.sin(u * Math.PI * 4.2 + v * 2.1) * 0.13 + Math.sin(u * Math.PI * 8 - v * 3) * 0.035;
      const drape = Math.sin(v * Math.PI) * 0.28 + Math.sin(u * Math.PI * 2.2) * 0.12;
      positions.push((u - 0.5) * 2.55, (v - 0.5) * 2.2 + fold, drape + fold * 0.8);
      const edge = Math.min(u, 1 - u, v, 1 - v);
      const color = edge < 0.035 ? zari : wine.clone().lerp(ruby, 0.35 + 0.35 * Math.sin(v * Math.PI * 3 + u * 6));
      colors.push(color.r, color.g, color.b);
      if (x < across && y < length) {
        const a = y * (across + 1) + x;
        const b = a + across + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function DrapedSilk() {
  const group = useRef(null);
  const geometry = useMemo(createDrapeGeometry, []);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.rotation.y = Math.sin(clock.elapsedTime * 0.34) * 0.13;
    group.current.rotation.z = Math.sin(clock.elapsedTime * 0.22) * 0.035;
  });
  return <group ref={group} rotation={[-0.12, -0.2, -0.12]}>
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.62} metalness={0.14} />
    </mesh>
  </group>;
}

export default function HeroSilk3D() {
  return <div className="hero-silk-3d" aria-label="Interactive floating 3D silk drape" role="img">
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 4.4], fov: 42 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={1.25} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} color="#fff0d3" />
      <pointLight position={[-3, -1, 2]} intensity={1.4} color="#c34c65" />
      <PresentationControls global snap={{ mass: 1, tension: 170 }} rotation={[0, -0.15, 0]} polar={[-0.35, 0.35]} azimuth={[-0.55, 0.55]}>
        <Float speed={1.1} rotationIntensity={0.08} floatIntensity={0.2}><DrapedSilk /></Float>
      </PresentationControls>
    </Canvas>
    <span className="hero-silk-caption">HANDWOVEN · MADE TO MOVE</span>
  </div>;
}
