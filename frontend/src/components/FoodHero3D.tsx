import { Suspense, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, MeshDistortMaterial, Sphere } from '@react-three/drei'
import * as THREE from 'three'

function FoodOrb({ position, color, speed }: { position: [number, number, number]; color: string; speed: number }) {
  const ref = useRef<THREE.Mesh>(null!)
  useFrame((state) => {
    ref.current.rotation.x = state.clock.elapsedTime * speed
    ref.current.rotation.y = state.clock.elapsedTime * speed * 0.5
  })
  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={2}>
      <Sphere ref={ref} args={[0.8, 32, 32]} position={position}>
        <MeshDistortMaterial color={color} attach="material" distort={0.4} speed={2} roughness={0.2} metalness={0.8} />
      </Sphere>
    </Float>
  )
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#f97316" />
      <pointLight position={[-10, -5, 5]} intensity={0.5} color="#a855f7" />
      <FoodOrb position={[-2, 0, 0]} color="#f97316" speed={0.3} />
      <FoodOrb position={[2, 1, -1]} color="#eab308" speed={0.2} />
      <FoodOrb position={[0, -1, 1]} color="#ef4444" speed={0.4} />
    </>
  )
}

export default function FoodHero3D() {
  return (
    <div className="w-full h-[400px] md:h-[500px] rounded-3xl overflow-hidden glass">
      <Suspense fallback={<div className="w-full h-full flex items-center justify-center text-white/50">Loading 3D...</div>}>
        <Canvas camera={{ position: [0, 0, 6], fov: 45 }}>
          <Scene />
        </Canvas>
      </Suspense>
    </div>
  )
}
