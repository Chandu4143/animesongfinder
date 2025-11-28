'use client';

import { useMemo } from 'react';
import { SongCard } from '@/types/song';
import { SongCard3D } from './SongCard3D';

/** Number of cards to render - fixed for stability */
export const VISIBLE_CARDS = 60;

interface SongGridProps {
  songs: SongCard[];
  onSongClick: (song: SongCard) => void;
  onSongHover: (songId: string | null) => void;
}

// Seeded random for consistent positions
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9999) * 10000;
  return x - Math.floor(x);
}

/**
 * Calculates 3D positions for song cards in an infinite-feeling spiral/cloud layout
 * Creates a more organic, space-like distribution with better spacing
 */
export function calculateGridPositions(count: number): [number, number, number][] {
  const positions: [number, number, number][] = [];
  
  // Create a spiral galaxy-like distribution with more spacing
  const goldenAngle = Math.PI * (3 - Math.sqrt(5)); // Golden angle for natural distribution
  
  for (let i = 0; i < count; i++) {
    // Spiral distribution with increased spacing
    const t = i / count;
    const radius = 8 + t * 80; // Start further out, expand more
    const theta = i * goldenAngle;
    
    // Convert to 3D coordinates with more variation and spacing
    const x = radius * Math.cos(theta) + (seededRandom(i * 73) - 0.5) * 12;
    const y = radius * Math.sin(theta) * 0.5 + (seededRandom(i * 91) - 0.5) * 10;
    const z = (seededRandom(i * 47) - 0.5) * 40 - 10; // More depth variation
    
    positions.push([x, y, z]);
  }
  
  return positions;
}

/**
 * SongGrid component that manages the layout and rendering of song cards
 * in 3D space. Renders all cards and lets Three.js handle frustum culling.
 * 
 * No dynamic culling = no screen blanking during camera movement.
 */
export function SongGrid({ songs, onSongClick, onSongHover }: SongGridProps) {
  // Calculate positions for all songs (memoized and stable)
  const positions = useMemo(
    () => calculateGridPositions(songs.length),
    [songs.length]
  );
  
  // Limit to VISIBLE_CARDS for performance, but keep them stable (no dynamic updates)
  const visibleSongs = useMemo(() => {
    return songs.slice(0, VISIBLE_CARDS).map((song, index) => ({
      song,
      position: positions[index] as [number, number, number],
    }));
  }, [songs, positions]);
  
  return (
    <group>
      {visibleSongs.map(({ song, position }) => (
        <SongCard3D
          key={song.id}
          song={song}
          position={position}
          onClick={onSongClick}
          onHover={onSongHover}
        />
      ))}
    </group>
  );
}

export default SongGrid;
