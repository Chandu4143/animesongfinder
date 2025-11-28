import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { SongCard } from '@/types/song';
import { 
  MAX_VISIBLE_CARDS, 
  calculateGridPositions, 
  getVisibleSongs 
} from '@/components/3d/SongGrid';

// Generator for valid SongCard objects
const songCardArb: fc.Arbitrary<SongCard> = fc.record({
  id: fc.string({ minLength: 1 }),
  imageUrl: fc.webUrl(),
  title: fc.string({ minLength: 1 }),
  artist: fc.string({ minLength: 1 }),
  spotifyUrl: fc.option(fc.webUrl(), { nil: undefined }),
  youtubeUrl: fc.option(fc.webUrl(), { nil: undefined }),
  previewUrl: fc.option(fc.webUrl(), { nil: undefined }),
  popularity: fc.option(fc.integer({ min: 0, max: 100 }), { nil: undefined }),
});

// Generator for camera position
const cameraPositionArb = fc.record({
  x: fc.float({ min: -100, max: 100, noNaN: true }),
  y: fc.float({ min: -100, max: 100, noNaN: true }),
  z: fc.float({ min: -100, max: 100, noNaN: true }),
});

/**
 * **Feature: infinite-anime-song-universe, Property 1: Card render limit**
 * 
 * *For any* list of songs of arbitrary length, the number of cards rendered 
 * in the 3D scene SHALL never exceed 40.
 * 
 * **Validates: Requirements 1.5**
 */
describe('Property 1: Card render limit', () => {
  it('should never render more than MAX_VISIBLE_CARDS (40) regardless of input size', () => {
    fc.assert(
      fc.property(
        fc.array(songCardArb, { minLength: 0, maxLength: 1000 }),
        cameraPositionArb,
        (songs, cameraPosition) => {
          const positions = calculateGridPositions(songs.length);
          const visibleSongs = getVisibleSongs(songs, positions, cameraPosition);
          
          // The number of visible songs should never exceed MAX_VISIBLE_CARDS
          expect(visibleSongs.length).toBeLessThanOrEqual(MAX_VISIBLE_CARDS);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return all songs when count is less than or equal to MAX_VISIBLE_CARDS', () => {
    fc.assert(
      fc.property(
        fc.array(songCardArb, { minLength: 1, maxLength: MAX_VISIBLE_CARDS }),
        cameraPositionArb,
        (songs, cameraPosition) => {
          const positions = calculateGridPositions(songs.length);
          const visibleSongs = getVisibleSongs(songs, positions, cameraPosition);
          
          // When input is <= MAX_VISIBLE_CARDS, all songs should be visible
          expect(visibleSongs.length).toBe(songs.length);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return exactly MAX_VISIBLE_CARDS when input exceeds limit', () => {
    fc.assert(
      fc.property(
        fc.array(songCardArb, { minLength: MAX_VISIBLE_CARDS + 1, maxLength: 500 }),
        cameraPositionArb,
        (songs, cameraPosition) => {
          const positions = calculateGridPositions(songs.length);
          const visibleSongs = getVisibleSongs(songs, positions, cameraPosition);
          
          // When input exceeds MAX_VISIBLE_CARDS, exactly MAX_VISIBLE_CARDS should be returned
          expect(visibleSongs.length).toBe(MAX_VISIBLE_CARDS);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return songs that exist in the original array', () => {
    fc.assert(
      fc.property(
        fc.array(songCardArb, { minLength: 1, maxLength: 200 }),
        cameraPositionArb,
        (songs, cameraPosition) => {
          const positions = calculateGridPositions(songs.length);
          const visibleSongs = getVisibleSongs(songs, positions, cameraPosition);
          
          // All visible songs should exist in the original array
          for (const { song } of visibleSongs) {
            const found = songs.some(s => s.id === song.id);
            expect(found).toBe(true);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return empty array for empty input', () => {
    const positions = calculateGridPositions(0);
    const visibleSongs = getVisibleSongs([], positions, { x: 0, y: 0, z: 15 });
    
    expect(visibleSongs).toHaveLength(0);
  });
});
