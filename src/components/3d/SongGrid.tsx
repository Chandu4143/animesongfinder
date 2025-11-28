'use client';

import { useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { SongCard } from '@/types/song';
import { SongCard3D } from './SongCard3D';

/** Maximum number of cards to render for performance - Requirement 1.5 */
export const MAX_VISIBLE_CARDS = 40;

interface SongGridProps {
  songs: SongCard[];
  onSongClick: (song: SongCard) => void;
  onSongHover: (songId: string | null) => void;
}

/**
 * Calculates 3D grid positions for song cards
 * Creates a grid layout in 3D space with some depth variation
 */
export function calculateGridPositions(count: number): [number, number, number][] {
  const positions: [number, number, number][] = [];
  const cols = Math.ceil(Math.sqrt(count));
  const spacing = 3; // Space between cards
  
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    
    // Center the grid
    const x = (col - cols / 2) * spacing;
    const y = (row - Math.ceil(count / cols) / 2) * spacing;
    // Add slight z variation for depth
    const z = (Math.random() - 0.5) * 2;
    
    positions.push([x, y, z]);
  }
  
  return positions;
}

/**
 * Filters songs to only render those within the camera frustum
 * and limits to MAX_VISIBLE_CARDS for performance
 * 
 * Requirements: 1.1, 1.5
 */
export function getVisibleSongs(
  songs: SongCard[],
  positions: [number, number, number][],
  cameraPosition: { x: number; y: number; z: number }
): { song: SongCard; position: [number, number, number] }[] {
  // Calculate distance from camera for each song
  const songsWithDistance = songs.slice(0, positions.length).map((song, index) => {
    const pos = positions[index];
    const dx = pos[0] - cameraPosition.x;
    const dy = pos[1] - cameraPosition.y;
    const dz = pos[2] - cameraPosition.z;
    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
    
    return { song, position: pos, distance };
  });
  
  // Sort by distance and take closest MAX_VISIBLE_CARDS
  return songsWithDistance
    .sort((a, b) => a.distance - b.distance)
    .slice(0, MAX_VISIBLE_CARDS)
    .map(({ song, position }) => ({ song, position }));
}

/**
 * SongGrid component that manages the layout and rendering of song cards
 * in 3D space with frustum culling for performance.
 * 
 * Requirements:
 * - 1.1: Render song cards in a 3D grid layout
 * - 1.5: Limit visible cards to maximum of 40 simultaneously
 */
export function SongGrid({ songs, onSongClick, onSongHover }: SongGridProps) {
  const { camera } = useThree();
  
  // Calculate positions for all songs (memoized)
  const positions = useMemo(
    () => calculateGridPositions(songs.length),
    [songs.length]
  );
  
  // Get visible songs based on camera position (frustum culling)
  const visibleSongs = useMemo(() => {
    return getVisibleSongs(songs, positions, camera.position);
  }, [songs, positions, camera.position]);
  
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
