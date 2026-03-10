'use client'

import { useEffect, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Sphere, Line } from '@react-three/drei'
import * as THREE from 'three'

function BlockchainNode({ position, color }: { position: [number, number, number], color: string }) {
  return (
    <Sphere position={position} args={[0.3, 32, 32]}>
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.5}
      />
    </Sphere>
  )
}

function Connection({ start, end }: { start: [number, number, number], end: [number, number, number] }) {
  const points = [start, end].map((p) => new THREE.Vector3(...p))
  const geometry = new THREE.BufferGeometry().setFromPoints(points)
  
  return (
    <Line
      points={points}
      color="#00f0ff"
      lineWidth={1}
      transparent
      opacity={0.3}
    />
  )
}

export default function BlockchainVisualization() {
  const nodes = [
    { pos: [-3, 0, 0], color: '#00f0ff' },
    { pos: [0, 2, -2], color: '#b026ff' },
    { pos: [3, 0, 0], color: '#ff00ff' },
    { pos: [0, -2, -2], color: '#00f0ff' },
    { pos: [0, 0, 2], color: '#b026ff' },
  ]

  const connections = [
    [0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 4], [2, 4], [3, 4]
  ]

  return (
    <div className="absolute inset-0 w-full h-full">
      <Canvas camera={{ position: [0, 0, 8], fov: 75 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#00f0ff" />
        
        {nodes.map((node, i) => (
          <BlockchainNode
            key={i}
            position={node.pos as [number, number, number]}
            color={node.color}
          />
        ))}
        
        {connections.map(([start, end], i) => (
          <Connection
            key={i}
            start={nodes[start].pos as [number, number, number]}
            end={nodes[end].pos as [number, number, number]}
          />
        ))}
        
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.5}
        />
      </Canvas>
    </div>
  )
}
