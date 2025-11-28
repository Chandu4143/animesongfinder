'use client';

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard, Text } from '@react-three/drei';
import * as THREE from 'three';
import { SongCard } from '@/types/song';

interface SongCard3DProps {
  song: SongCard;
  position: [number, number, number];
  onClick: (song: SongCard) => void;
  onHover: (songId: string | null) => void;
}

/**
 * Basic 3D song card component placeholder.
 * Full implementation with textures and hover effects is in Task 6.
 * 
 * Requirements: 1.2, 1.4 (billboarding)
 */
export function SongCard3D({ song, position, onClick, onHover }: SongCard3DProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  
  // Gentle floating animation - Requirement 1.4
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * 0.1;
    }
  });

  const handlePointerOver = () => {
    setHovered(true);
    onHover(song.id);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    setHovered(false);
    onHover(null);
    document.body.style.cursor = 'auto';
  };

  const handleClick = () => {
    onClick(song);
  };

  return (
    <Billboard
      follow={true}
      lockX={false}
      lockY={false}
      lockZ={false}
    >
      <mesh
        ref={meshRef}
        position={position}
        scale={hovered ? 1.15 : 1}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <planeGeometry args={[2, 2]} />
        <meshStandardMaterial
          color={hovered ? '#31b8c6' : '#333333'}
          emissive={hovered ? '#31b8c6' : '#000000'}
          emissiveIntensity={hovered ? 0.3 : 0}
        />
      </mesh>
      <Text
        position={[position[0], position[1] - 1.3, position[2]]}
        fontSize={0.2}
        color="white"
        anchorX="center"
        anchorY="top"
        maxWidth={2}
      >
        {song.title}
      </Text>
    </Billboard>
  );
}

export default SongCard3D;
