'use client';

import { useRef, useState, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture, Text } from '@react-three/drei';
import * as THREE from 'three';
import { SongCard } from '@/types/song';

interface SongCard3DProps {
  song: SongCard;
  position: [number, number, number];
  onClick: (song: SongCard) => void;
  onHover?: (songId: string | null) => void;
}

// Constants for hover effects - minimal and subtle
const HOVER_SCALE = 1.05; // Very subtle 5% scale on hover
const NORMAL_SCALE = 1;
const TEAL_GLOW_COLOR = '#31b8c6';
const TRANSITION_SPEED = 0.15;

// Seeded random for consistent animation offsets
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9999) * 10000;
  return x - Math.floor(x);
}

/**
 * 3D Song Card component that displays song artwork as a floating card in 3D space.
 * 
 * Features:
 * - Loads song artwork as texture (Requirement 1.2)
 * - Card always faces camera with smooth rotation (Requirement 1.2)
 * - Gentle floating animation for space debris effect (Requirement 1.4)
 * - Hover state with 120% scale (Requirement 3.1)
 * - Teal glow effect on hover (Requirement 3.2)
 * - Smooth transitions 200-300ms (Requirement 3.6)
 * - Click handler to emit song data (Requirement 4.1)
 */
export function SongCard3D({ song, position, onClick, onHover }: SongCard3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const currentScale = useRef(NORMAL_SCALE);
  const currentEmissive = useRef(0);
  const { camera } = useThree();
  
  // Unique animation offsets based on song id for variety
  const animOffsets = useMemo(() => {
    const seed = song.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return {
      floatSpeed: 0.3 + seededRandom(seed) * 0.4,
      floatAmplitude: 0.15 + seededRandom(seed * 2) * 0.2,
      phaseX: seededRandom(seed * 5) * Math.PI * 2,
      phaseY: seededRandom(seed * 6) * Math.PI * 2,
      phaseZ: seededRandom(seed * 7) * Math.PI * 2,
    };
  }, [song.id]);
  
  // Load song artwork as texture - Requirement 1.2
  const texture = useTexture(song.imageUrl);
  
  // Configure texture for better quality
  useMemo(() => {
    if (texture) {
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.colorSpace = THREE.SRGBColorSpace;
    }
  }, [texture]);

  // Animation frame for floating effect and smooth transitions
  useFrame((state) => {
    if (!groupRef.current || !meshRef.current) return;
    
    const time = state.clock.elapsedTime;
    const { floatSpeed, floatAmplitude, phaseX, phaseY, phaseZ } = animOffsets;
    
    // Multi-axis floating animation - creates organic space debris effect
    const floatX = Math.sin(time * floatSpeed + phaseX) * floatAmplitude * 0.5;
    const floatY = Math.sin(time * floatSpeed * 0.8 + phaseY) * floatAmplitude;
    const floatZ = Math.cos(time * floatSpeed * 0.6 + phaseZ) * floatAmplitude * 0.3;
    
    // Apply position with floating
    groupRef.current.position.set(
      position[0] + floatX,
      position[1] + floatY,
      position[2] + floatZ
    );
    
    // Make card face camera - simple lookAt without quaternion manipulation
    groupRef.current.lookAt(camera.position);
    
    // Smooth scale transition - lerp towards target scale
    const targetScale = hovered ? HOVER_SCALE : NORMAL_SCALE;
    currentScale.current = THREE.MathUtils.lerp(currentScale.current, targetScale, TRANSITION_SPEED);
    meshRef.current.scale.setScalar(currentScale.current);
    
    // Minimal glow effect on hover
    const targetEmissive = hovered ? 0.15 : 0;
    currentEmissive.current = THREE.MathUtils.lerp(currentEmissive.current, targetEmissive, TRANSITION_SPEED);
    
    const material = meshRef.current.material as THREE.MeshStandardMaterial;
    if (material.emissiveIntensity !== undefined) {
      material.emissiveIntensity = currentEmissive.current;
    }
  });

  // Hover handlers - Requirements 3.1, 3.2, 3.3, 3.4, 3.5
  const handlePointerOver = () => {
    setHovered(true);
    onHover?.(song.id);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    setHovered(false);
    onHover?.(null);
    document.body.style.cursor = 'auto';
  };

  // Click handler - Requirement 4.1
  const handleClick = () => {
    onClick(song);
  };

  return (
    <group ref={groupRef} position={position}>
      {/* Main card mesh with artwork texture */}
      <mesh
        ref={meshRef}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <planeGeometry args={[2, 2]} />
        <meshStandardMaterial
          map={texture}
          emissive={TEAL_GLOW_COLOR}
          emissiveIntensity={0}
          transparent={true}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Song title text below card */}
      <Text
        position={[0, -1.3, 0]}
        fontSize={0.18}
        color={hovered ? TEAL_GLOW_COLOR : '#ffffff'}
        anchorX="center"
        anchorY="top"
        maxWidth={2}
        outlineWidth={0.01}
        outlineColor="#000000"
      >
        {song.title}
      </Text>
      
      {/* Artist name text */}
      <Text
        position={[0, -1.55, 0]}
        fontSize={0.14}
        color={hovered ? '#ffffff' : '#aaaaaa'}
        anchorX="center"
        anchorY="top"
        maxWidth={2}
        outlineWidth={0.008}
        outlineColor="#000000"
      >
        {song.artist}
      </Text>
    </group>
  );
}

export default SongCard3D;
