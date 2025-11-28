'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Starfield background component that creates an infinite space effect
 * with slowly drifting particles.
 * 
 * Requirement 1.3: WHEN the 3D scene is active THEN the System SHALL display 
 * a particle-based starfield background that drifts slowly
 */
export function Starfield() {
  const starsRef = useRef<THREE.Points>(null);
  const starsRef2 = useRef<THREE.Points>(null);

  // Slow drift animation for the starfield
  useFrame((_, delta) => {
    if (starsRef.current) {
      // Very slow rotation to create drift effect
      starsRef.current.rotation.x += delta * 0.008;
      starsRef.current.rotation.y += delta * 0.004;
    }
    if (starsRef2.current) {
      // Counter-rotation for depth
      starsRef2.current.rotation.x -= delta * 0.003;
      starsRef2.current.rotation.y += delta * 0.006;
    }
  });

  return (
    <>
      {/* Main star layer */}
      <Stars
        ref={starsRef}
        radius={200}      // Larger radius for infinite feel
        depth={100}       // Deeper star field
        count={8000}      // More stars
        factor={5}        // Larger size factor
        saturation={0}    // White stars
        fade              // Fade stars at edges
        speed={0.3}       // Slower twinkle
      />
      {/* Secondary distant star layer for depth */}
      <Stars
        ref={starsRef2}
        radius={300}      // Even larger radius
        depth={150}       // Very deep
        count={4000}      // Fewer but distant
        factor={3}        // Smaller distant stars
        saturation={0.2}  // Slight color variation
        fade
        speed={0.2}
      />
    </>
  );
}

export default Starfield;
