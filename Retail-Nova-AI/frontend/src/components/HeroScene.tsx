import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Float, MeshDistortMaterial, Environment, ContactShadows } from '@react-three/drei';

function StoreScene() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[6, 8, 5]} intensity={1.6} color="#ffd7b0" />
      <pointLight position={[-6, 4, -4]} intensity={1.2} color="#ff7a45" />
      <pointLight position={[4, 2, 4]} intensity={0.8} color="#4fd1c5" />

      <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.6}>
        <group position={[0, -0.2, 0]}>
          {/* base platform */}
          <mesh position={[0,-1.1,0]} receiveShadow>
            <cylinderGeometry args={[2.8, 3.1, 0.35, 64]} />
            <meshStandardMaterial color="#1a2432" metalness={0.5} roughness={0.4} />
          </mesh>
          {/* central tower / store */}
          <mesh position={[0,0.3,0]}>
            <boxGeometry args={[1.6, 2.2, 1.6]} />
            <meshStandardMaterial color="#243247" metalness={0.3} roughness={0.35} />
          </mesh>
          <mesh position={[0,1.55,0]}>
            <boxGeometry args={[1.9, 0.25, 1.9]} />
            <meshStandardMaterial color="#ff7a45" metalness={0.4} roughness={0.3} emissive="#ff7a45" emissiveIntensity={0.25} />
          </mesh>
          {/* shelves */}
          {[-0.45, 0.45].map((x,i) => (
            <mesh key={i} position={[x, 0.2, 0.85]}>
              <boxGeometry args={[0.5, 1.2, 0.1]} />
              <meshStandardMaterial color="#3a4f66" metalness={0.2} roughness={0.5} />
            </mesh>
          ))}
          {/* glowing window */}
          <mesh position={[0,0.5,0.81]}>
            <planeGeometry args={[0.9,0.9]} />
            <meshStandardMaterial color="#ffc98a" emissive="#ffb067" emissiveIntensity={1.2} toneMapped={false} />
          </mesh>
          {/* orbiting data nodes */}
          {[0,1,2,3,4,5].map((i) => {
            const a = (i/6) * Math.PI * 2;
            return (
              <Float key={i} speed={2} floatIntensity={0.8}>
                <mesh position={[Math.cos(a)*2.2, 0.3 + (i%2)*0.6, Math.sin(a)*2.2]}>
                  <sphereGeometry args={[0.12, 24, 24]} />
                  <meshStandardMaterial color={i%2===0 ? "#ff8f5a" : "#4fd1c5"} emissive={i%2===0 ? "#ff7a45" : "#4fd1c5"} emissiveIntensity={1.5} />
                </mesh>
              </Float>
            );
          })}
          {/* floating ring */}
          <mesh rotation={[Math.PI/2,0,0]} position={[0,0.1,0]}>
            <torusGeometry args={[2.3, 0.025, 16, 120]} />
            <meshStandardMaterial color="#ff9b6a" emissive="#ff7a45" emissiveIntensity={0.6} transparent opacity={0.8} />
          </mesh>
          {/* small boxes / inventory */}
          {[[-1.3,-0.85,0.8],[1.4,-0.85,0.6],[1.1,-0.85,-1.1],[-1.1,-0.85,-1.0]].map((p, i) => (
            <mesh key={i} position={p as any}>
              <boxGeometry args={[0.45,0.45,0.45]} />
              <meshStandardMaterial color={i%2===0 ? "#d8a06a" : "#7b8fa6"} metalness={0.1} roughness={0.6} />
            </mesh>
          ))}
          {/* holographic dome */}
          <mesh position={[0, 2.1, 0]}>
            <sphereGeometry args={[0.55, 32, 32, 0, Math.PI*2, 0, Math.PI/2]} />
            <MeshDistortMaterial color="#7fded5" transparent opacity={0.25} distort={0.2} speed={2} />
          </mesh>
        </group>
      </Float>
      <ContactShadows position={[0,-1.35,0]} opacity={0.45} scale={10} blur={2.2} far={4} />
      <Environment preset="city" />
      <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.6} minPolarAngle={Math.PI/3} maxPolarAngle={Math.PI/2.05} />
    </>
  );
}

export default function HeroScene() {
  return (
    <Canvas camera={{ position: [5.2, 3.2, 5.2], fov: 42 }} dpr={[1, 1.8]} gl={{ antialias: true, alpha: true }}>
      <StoreScene />
    </Canvas>
  );
}
