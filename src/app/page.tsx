'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Html, OrbitControls, Text } from '@react-three/drei'
import { Suspense, useMemo, useRef } from 'react'
import * as THREE from 'three'

function Pedestal() {
  return (
    <group position={[0, -1.5, 0]}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[1.25, 1.5, 0.45, 64]} />
        <meshStandardMaterial color="#0f172a" roughness={0.55} metalness={0.15} />
      </mesh>

      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.9, 1.05, 0.18, 64]} />
        <meshStandardMaterial color="#111827" roughness={0.45} metalness={0.2} />
      </mesh>

      {/* Plaque */}
      <mesh position={[0, 0.16, 1.02]} castShadow>
        <boxGeometry args={[1.35, 0.35, 0.08]} />
        <meshStandardMaterial color="#1f2937" roughness={0.7} metalness={0.15} />
      </mesh>
      <Text
        position={[0, 0.16, 1.07]}
        fontSize={0.12}
        color="#fde68a"
        anchorX="center"
        anchorY="middle"
      >
        Shiv Jayanti
      </Text>

      {/* Base plate */}
      <mesh position={[0, -0.26, 0]} receiveShadow>
        <cylinderGeometry args={[2.8, 2.8, 0.05, 64]} />
        <meshStandardMaterial color="#111827" roughness={1} metalness={0} />
      </mesh>
    </group>
  )
}

function FortSilhouette() {
  // A stylized fort wall with battlements (simple boxes). Not historically exact.
  const blocks = useMemo(() => {
    const arr: Array<{ x: number; w: number; h: number }> = []
    const rng = mulberry32(7)
    let x = -6
    while (x < 6) {
      const w = 0.5 + rng() * 0.9
      const h = 0.7 + rng() * 1.4
      arr.push({ x: x + w / 2, w, h })
      x += w + 0.06
    }
    return arr
  }, [])

  return (
    <group position={[0, -0.3, -6]}>
      {blocks.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2 - 1.5, 0]} castShadow>
          <boxGeometry args={[b.w, b.h, 0.5]} />
          <meshStandardMaterial color="#0b1220" roughness={1} metalness={0} />
        </mesh>
      ))}
      {/* Battlements */}
      {blocks
        .filter((_, i) => i % 3 === 0)
        .map((b, i) => (
          <mesh key={`b-${i}`} position={[b.x, b.h - 1.1, 0.3]} castShadow>
            <boxGeometry args={[0.2, 0.25, 0.2]} />
            <meshStandardMaterial color="#0b1220" roughness={1} />
          </mesh>
        ))}
    </group>
  )
}

function SaffronFlag() {
  const meshRef = useRef<THREE.Mesh>(null)
  const matRef = useRef<THREE.ShaderMaterial>(null)

  const shader = useMemo(() => {
    return {
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#f97316') },
      },
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;

        void main() {
          vUv = uv;
          vec3 p = position;

          float wave1 = sin((uv.x * 6.0) + (uTime * 1.8)) * 0.12;
          float wave2 = sin((uv.x * 12.0) + (uTime * 2.6)) * 0.05;
          float amp = (0.15 + uv.x) * 0.6;

          p.z += (wave1 + wave2) * amp;
          p.y += sin((uv.x * 4.0) + (uTime * 1.2)) * 0.03 * amp;

          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying vec2 vUv;

        void main() {
          float shade = 0.85 + 0.15 * sin(vUv.x * 3.14159);
          vec3 col = uColor * shade;

          // subtle darker border
          float edge = smoothstep(0.0, 0.03, vUv.y) * smoothstep(0.0, 0.03, 1.0 - vUv.y);
          col *= mix(0.88, 1.0, edge);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }
  }, [])

  useFrame((_, dt) => {
    if (matRef.current) matRef.current.uniforms.uTime.value += dt
    if (meshRef.current) meshRef.current.rotation.y = -0.35
  })

  return (
    <group position={[1.05, 0.1, 0]} rotation={[0, -0.3, 0]}>
      {/* Pole */}
      <mesh position={[-0.8, -0.2, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 2.5, 24]} />
        <meshStandardMaterial color="#111827" roughness={0.7} metalness={0.2} />
      </mesh>

      {/* Flag cloth */}
      <mesh ref={meshRef} position={[0.15, 0.75, 0]} castShadow>
        <planeGeometry args={[1.6, 0.9, 64, 32]} />
        <shaderMaterial ref={matRef} attach="material" {...shader} />
      </mesh>

      {/* Tail notch */}
      <mesh position={[0.95, 0.75, -0.01]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.07, 0.16, 3]} />
        <meshStandardMaterial color="#f97316" roughness={0.9} />
      </mesh>
    </group>
  )
}

function Petals() {
  const pointsRef = useRef<THREE.Points>(null)

  const { positions, speeds, phases, colors } = useMemo(() => {
    const count = 600
    const pos = new Float32Array(count * 3)
    const spd = new Float32Array(count)
    const ph = new Float32Array(count)
    const col = new Float32Array(count * 3)
    const rng = mulberry32(42)

    const c1 = new THREE.Color('#fb7185') // rose
    const c2 = new THREE.Color('#f59e0b') // amber

    for (let i = 0; i < count; i++) {
      const x = (rng() - 0.5) * 10
      const y = rng() * 6 + 0.5
      const z = (rng() - 0.5) * 10
      pos[i * 3 + 0] = x
      pos[i * 3 + 1] = y
      pos[i * 3 + 2] = z

      spd[i] = 0.15 + rng() * 0.35
      ph[i] = rng() * Math.PI * 2

      const mix = rng()
      const c = c1.clone().lerp(c2, mix)
      col[i * 3 + 0] = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
    }

    return { positions: pos, speeds: spd, phases: ph, colors: col }
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const pts = pointsRef.current
    if (!pts) return

    const arr = (pts.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array

    for (let i = 0; i < speeds.length; i++) {
      const idx = i * 3
      arr[idx + 1] -= speeds[i] * 0.02
      arr[idx + 0] += Math.sin(t * 0.7 + phases[i]) * 0.002
      arr[idx + 2] += Math.cos(t * 0.6 + phases[i]) * 0.002

      if (arr[idx + 1] < -1.2) {
        arr[idx + 1] = 6 + (i % 7) * 0.05
      }
    }

    ;(pts.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        vertexColors
        transparent
        opacity={0.8}
        depthWrite={false}
      />
    </points>
  )
}

function SkyBackdrop() {
  return (
    <mesh position={[0, 2.2, -10]}>
      <planeGeometry args={[40, 20]} />
      <meshBasicMaterial color="#ffedd5" />
    </mesh>
  )
}

export default function Page() {
  return (
    <div className="h-screen w-screen bg-gradient-to-b from-orange-50 via-white to-slate-100">
      <div className="absolute left-0 right-0 top-0 z-10 mx-auto max-w-5xl px-4 py-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-2xl font-semibold tracking-tight text-slate-900">
              Shiv Jayanti
            </div>
            <div className="mt-1 text-sm text-slate-600">
              A lightweight 3D tribute scene (no external model).
            </div>
          </div>
          <div className="text-xs text-slate-500">drag to rotate · scroll to zoom</div>
        </div>
      </div>

      <Canvas
        shadows
        camera={{ position: [0.2, 0.7, 4.5], fov: 42 }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={["#fff7ed"]} />

        <ambientLight intensity={0.4} />
        <directionalLight
          castShadow
          position={[3.5, 6, 2.5]}
          intensity={1.35}
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <directionalLight position={[-4, 2, -3]} intensity={0.35} />

        <Suspense
          fallback={
            <Html center>
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow">
                Loading scene…
              </div>
            </Html>
          }
        >
          <Environment preset="sunset" />
        </Suspense>

        {/* Ground */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -1.85, 0]}
          receiveShadow
        >
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.92} />
        </mesh>

        <SkyBackdrop />
        <FortSilhouette />
        <Pedestal />
        <SaffronFlag />
        <Petals />

        {/* Headline in 3D space */}
        <Text
          position={[0, 1.05, 0]}
          fontSize={0.25}
          color="#0f172a"
          anchorX="center"
          anchorY="middle"
        >
          जय शिवराय
        </Text>

        <OrbitControls enablePan={false} autoRotate autoRotateSpeed={0.45} />
      </Canvas>
    </div>
  )
}

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
