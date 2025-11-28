'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, useState, useCallback } from 'react';
import { SongCard } from '@/types/song';
import { Starfield, SongGrid } from '@/components/3d';

interface ThreeDImageGalleryProps {
  songs: SongCard[];
  onSongClick?: (song: SongCard) => void;
}

/**
 * Main 3D gallery component that renders song cards in a WebGL canvas
 * with camera controls for rotation, zoom, and pan.
 * 
 * Requirements: 2.1, 2.2, 2.3, 2.4
 */
export function ThreeDImageGallery({ songs, onSongClick }: ThreeDImageGalleryProps) {
  const [, setHoveredSong] = useState<string | null>(null);

  const handleSongClick = useCallback((song: SongCard) => {
    onSongClick?.(song);
  }, [onSongClick]);

  const handleSongHover = useCallback((songId: string | null) => {
    setHoveredSong(songId);
  }, []);

  return (
    <div className="w-full h-full">
      <Canvas
        dpr={[1, 2]} // Adaptive DPR for performance
        camera={{ position: [0, 0, 25], fov: 70, near: 0.1, far: 1000 }}
        gl={{ antialias: true, alpha: false }}
      >
        <color attach="background" args={['#050510']} />
        
        {/* Enhanced lighting for better card visibility */}
        <ambientLight intensity={0.6} />
        <pointLight position={[10, 10, 20]} intensity={1.2} />
        <pointLight position={[-10, -10, 20]} intensity={0.8} color="#31b8c6" />
        <pointLight position={[0, 20, 0]} intensity={0.5} color="#ffffff" />
        
        <Suspense fallback={null}>
          {/* Starfield background - Requirement 1.3 */}
          <Starfield />
          
          {/* Song cards grid - Requirements 1.1, 1.5 */}
          <SongGrid
            songs={songs}
            onSongClick={handleSongClick}
            onSongHover={handleSongHover}
          />
        </Suspense>
        
        {/* Camera controls - Requirements 2.1, 2.2, 2.3, 2.4 */}
        <OrbitControls
          enableRotate={true}      // 2.1: Mouse drag rotates camera
          enableZoom={true}        // 2.2: Scroll wheel zooms
          enablePan={true}         // 2.3: Middle mouse pans
          rotateSpeed={0.6}
          zoomSpeed={1.2}
          panSpeed={0.8}
          minDistance={8}
          maxDistance={100}        // Allow zooming out further for infinite feel
          // 2.4: Smooth easing (damping provides 200-300ms feel)
          enableDamping={true}
          dampingFactor={0.08}
          // Allow full rotation for exploration
          maxPolarAngle={Math.PI}
          minPolarAngle={0}
        />
      </Canvas>
    </div>
  );
}

export default ThreeDImageGallery;
