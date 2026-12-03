
import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

function ShieldModel() {
  const shieldRef = useRef()
  const ringRef = useRef()

  const shape = new THREE.Shape()
  shape.moveTo(0, 1.65)
  shape.lineTo(1.05, 1.25)
  shape.lineTo(1, 0.25)
  shape.quadraticCurveTo(0.85, -0.9, 0, -1.55)
  shape.quadraticCurveTo(-0.85, -0.9, -1, 0.25)
  shape.lineTo(-1.05, 1.25)
  shape.closePath()

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelSize: 0.09,
    bevelThickness: 0.09,
  })

  useFrame((state, delta) => {
    shieldRef.current.rotation.y += delta * 0.35
    shieldRef.current.rotation.x =
      Math.sin(state.clock.elapsedTime * 0.5) * 0.08

    ringRef.current.rotation.z += delta * 0.18
  })

  return (
    <Float speed={1.5} floatIntensity={0.25}>
      <group ref={shieldRef}>
        <mesh geometry={geometry} position={[0, 0, -0.14]}>
          <meshStandardMaterial
            color="#263c82"
            metalness={0.9}
            roughness={0.22}
            emissive="#152c91"
            emissiveIntensity={0.65}
          />
        </mesh>

        <mesh position={[0, 0, 0.28]}>
          <sphereGeometry args={[0.52, 32, 32]} />
          <meshStandardMaterial
            color="#111b42"
            metalness={0.85}
            emissive="#312e81"
            emissiveIntensity={1}
          />
        </mesh>

        <mesh position={[0, 0, 0.82]}>
          <octahedronGeometry args={[0.32, 1]} />
          <meshStandardMaterial
            color="#a5b4fc"
            emissive="#6366f1"
            emissiveIntensity={3}
          />
        </mesh>

        <mesh ref={ringRef}>
          <torusGeometry args={[1.65, 0.018, 12, 100]} />
          <meshBasicMaterial color="#818cf8" />
        </mesh>

        <mesh rotation={[0.6, 0.4, 0.2]}>
          <torusGeometry args={[1.85, 0.012, 8, 100]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
      </group>
    </Float>
  )
}

export default function Shield3D() {
  return (
    <div className="w-full h-[360px] md:h-[480px]">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 45 }}
        dpr={[1, 1.5]}
      >
        <ambientLight intensity={1.2} />
        <directionalLight position={[3, 4, 5]} intensity={3} />
        <pointLight position={[-3, 1, 2]} intensity={35} color="#6366f1" />
        <pointLight position={[3, -2, 1]} intensity={25} color="#38bdf8" />

        <Sparkles
          count={75}
          scale={5}
          size={2}
          speed={0.4}
          color="#818cf8"
        />

        <ShieldModel />
      </Canvas>
    </div>
  )
}
