import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { transformSpotifyTrack, SpotifyTrack } from '@/types/song';

/**
 * **Feature: infinite-anime-song-universe, Property 10: Spotify response transformation**
 * 
 * *For any* valid Spotify track object, the transformation function SHALL produce 
 * a SongCard with: id matching track.id, title matching track.name, artist matching 
 * the first artist name, and imageUrl from album images.
 * 
 * **Validates: Requirements 9.3**
 */
describe('Property 10: Spotify response transformation', () => {
  // Generator for valid Spotify track objects
  const spotifyTrackArb = fc.record({
    id: fc.string({ minLength: 1 }),
    name: fc.string({ minLength: 1 }),
    artists: fc.array(
      fc.record({ name: fc.string({ minLength: 1 }) }),
      { minLength: 1 }
    ),
    album: fc.record({
      images: fc.array(
        fc.record({
          url: fc.webUrl(),
          width: fc.integer({ min: 64, max: 640 }),
        }),
        { minLength: 1 }
      ),
    }),
    external_urls: fc.record({
      spotify: fc.webUrl(),
    }),
    preview_url: fc.option(fc.webUrl(), { nil: null }),
    popularity: fc.integer({ min: 0, max: 100 }),
  }) as fc.Arbitrary<SpotifyTrack>;

  it('should transform valid Spotify tracks with correct field mappings', () => {
    fc.assert(
      fc.property(spotifyTrackArb, (track) => {
        const result = transformSpotifyTrack(track);

        // Result should not be null for valid tracks
        expect(result).not.toBeNull();

        if (result) {
          // id should match track.id
          expect(result.id).toBe(track.id);

          // title should match track.name
          expect(result.title).toBe(track.name);

          // artist should match first artist name
          expect(result.artist).toBe(track.artists[0].name);

          // imageUrl should come from album images
          const imageUrls = track.album.images.map(img => img.url);
          expect(imageUrls).toContain(result.imageUrl);
        }
      }),
      { numRuns: 100 }
    );
  });
});
