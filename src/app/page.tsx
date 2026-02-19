'use client'

import { Canvas } from '@react-three/fiber'
import { Environment, Html, OrbitControls, useGLTF } from '@react-three/drei'
import { Suspense } from 'react'

function ShivajiModel() {
  // Add your GLB here. If missing, the fallback UI will show.
  const gltf = useGLTF('/models/shivaji.glb')
  return <primitive object={gltf.scene} scale={1.6} position={[0, -1.2, 0]} />
}

function Pedestal() {
  return (
    <group position={[0, -1.6, 0]}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[1.25, 1.5, 0.45, 64]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[0, -0.26, 0]} receiveShadow>
        <cylinderGeometry args={[2.8, 2.8, 0.05, 64]} />
        <meshStandardMaterial color="#111827" roughness={1} metalness={0} />
      </mesh>
    </group>
  )
}

export default function Page() {
  return (
    <div className="h-screen w-screen bg-gradient-to-b from-orange-50 via-white to-slate-100">
      <div className="absolute left-0 right-0 top-0 z-10 mx-auto max-w-5xl px-4 py-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="text-2xl font-semibold tracking-tight text-slate-900">
              Shiv Jayanti
            </div>
            <div className="mt-1 text-sm text-slate-600">
              3D tribute scene (drop your model at{' '}
              <code className="rounded bg-slate-900/5 px-1 py-0.5">
                public/models/shivaji.glb
              </code>
              ).
            </div>
          </div>
          <div className="text-xs text-slate-500">
            Tip: drag to rotate · scroll to zoom
          </div>
        </div>
      </div>

      <Canvas
        shadows
        camera={{ position: [0, 0.6, 4.2], fov: 42 }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={["#fff7ed"]} />

        {/* Lights */}
        <ambientLight intensity={0.35} />
        <directionalLight
          castShadow
          position={[3.5, 6, 2.5]}
          intensity={1.2}
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <directionalLight position={[-4, 2, -3]} intensity={0.4} />

        {/* Ground */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.85, 0]} receiveShadow>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.9} metalness={0} />
        </mesh>

        <Pedestal />

        <Suspense
          fallback={
            <Html center>
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow">
                Add a model at <b>public/models/shivaji.glb</b>
              </div>
            </Html>
          }
        >
          <ShivajiModel />
          <Environment preset="sunset" />
        </Suspense>

        <OrbitControls enablePan={false} autoRotate autoRotateSpeed={0.6} />
      </Canvas>
    </div>
  )
}

useGLTF.preload('/models/shivaji.glb')
