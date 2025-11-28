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
        camera={{ position: [0, 0, 15], fov: 60 }}
        gl={{ antialias: true, alpha: false }}
      >
        <color attach="background" args={['#000000']} />
        
        {/* Ambient lighting for cards */}
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        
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
          rotateSpeed={0.5}
          zoomSpeed={0.8}
          panSpeed={0.5}
          minDistance={5}
          maxDistance={50}
          // 2.4: Smooth easing (damping provides 200-300ms feel)
          enableDamping={true}
          dampingFactor={0.05}
        />
      </Canvas>
    </div>
  );
}

export default ThreeDImageGallery;
