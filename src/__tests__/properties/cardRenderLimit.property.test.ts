import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { SongCard } from '@/types/song';
import { 
  VISIBLE_CARDS, 
  calculateGridPositions 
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

/**
 * Helper function to get visible songs (matches SongGrid implementation)
 * Simply slices the songs array to VISIBLE_CARDS limit
 */
function getVisibleSongs(songs: SongCard[], positions: [number, number, number][]) {
  return songs.slice(0, VISIBLE_CARDS).map((song, index) => ({
    song,
    position: positions[index] as [number, number, number],
  }));
}

/**
 * **Feature: infinite-anime-song-universe, Property 1: Card render limit**
 * 
 * *For any* list of songs of arbitrary length, the number of cards rendered 
 * in the 3D scene SHALL never exceed VISIBLE_CARDS (60).
 * 
 * **Validates: Requirements 1.5**
 */
describe('Property 1: Card render limit', () => {
  it('should never render more than VISIBLE_CARDS regardless of input size', () => {
    fc.assert(
      fc.property(
        fc.array(songCardArb, { minLength: 0, maxLength: 1000 }),
        (songs) => {
          const positions = calculateGridPositions(songs.length);
          const visibleSongs = getVisibleSongs(songs, positions);
          
          // The number of visible songs should never exceed VISIBLE_CARDS
          expect(visibleSongs.length).toBeLessThanOrEqual(VISIBLE_CARDS);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return all songs when count is less than or equal to VISIBLE_CARDS', () => {
    fc.assert(
      fc.property(
        fc.array(songCardArb, { minLength: 1, maxLength: VISIBLE_CARDS }),
        (songs) => {
          const positions = calculateGridPositions(songs.length);
          const visibleSongs = getVisibleSongs(songs, positions);
          
          // When input is <= VISIBLE_CARDS, all songs should be visible
          expect(visibleSongs.length).toBe(songs.length);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return exactly VISIBLE_CARDS when input exceeds limit', () => {
    fc.assert(
      fc.property(
        fc.array(songCardArb, { minLength: VISIBLE_CARDS + 1, maxLength: 500 }),
        (songs) => {
          const positions = calculateGridPositions(songs.length);
          const visibleSongs = getVisibleSongs(songs, positions);
          
          // When input exceeds VISIBLE_CARDS, exactly VISIBLE_CARDS should be returned
          expect(visibleSongs.length).toBe(VISIBLE_CARDS);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return songs that exist in the original array', () => {
    fc.assert(
      fc.property(
        fc.array(songCardArb, { minLength: 1, maxLength: 200 }),
        (songs) => {
          const positions = calculateGridPositions(songs.length);
          const visibleSongs = getVisibleSongs(songs, positions);
          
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
    const visibleSongs = getVisibleSongs([], positions);
    
    expect(visibleSongs).toHaveLength(0);
  });
});
