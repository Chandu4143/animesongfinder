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

  // Slow drift animation for the starfield
  useFrame((_, delta) => {
    if (starsRef.current) {
      // Very slow rotation to create drift effect
      starsRef.current.rotation.x += delta * 0.01;
      starsRef.current.rotation.y += delta * 0.005;
    }
  });

  return (
    <Stars
      ref={starsRef}
      radius={100}      // Radius of the sphere containing stars
      depth={50}        // Depth of the star field
      count={5000}      // Number of stars
      factor={4}        // Size factor
      saturation={0}    // White stars
      fade              // Fade stars at edges
      speed={0.5}       // Built-in twinkle speed
    />
  );
}

export default Starfield;
