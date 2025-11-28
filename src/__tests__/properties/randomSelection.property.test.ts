import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { selectRandomSong } from '@/lib/random';
import { SongCard } from '@/types/song';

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
 * **Feature: infinite-anime-song-universe, Property 7: Random selection validity**
 * 
 * *For any* non-empty array of SongCards, the random selection function 
 * SHALL return a SongCard that exists within that array.
 * 
 * **Validates: Requirements 7.1**
 */
describe('Property 7: Random selection validity', () => {
  it('should return a song that exists in the input array (uniform selection)', () => {
    fc.assert(
      fc.property(
        fc.array(songCardArb, { minLength: 1, maxLength: 100 }),
        (songs) => {
          const selected = selectRandomSong(songs, false);

          // Result should not be null for non-empty arrays
          expect(selected).not.toBeNull();

          // Selected song should exist in the original array
          if (selected) {
            const found = songs.some(song => song.id === selected.id);
            expect(found).toBe(true);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return a song that exists in the input array (weighted selection)', () => {
    fc.assert(
      fc.property(
        fc.array(songCardArb, { minLength: 1, maxLength: 100 }),
        (songs) => {
          const selected = selectRandomSong(songs, true);

          // Result should not be null for non-empty arrays
          expect(selected).not.toBeNull();

          // Selected song should exist in the original array
          if (selected) {
            const found = songs.some(song => song.id === selected.id);
            expect(found).toBe(true);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return null for empty arrays', () => {
    const result = selectRandomSong([], false);
    expect(result).toBeNull();

    const resultWeighted = selectRandomSong([], true);
    expect(resultWeighted).toBeNull();
  });
});
