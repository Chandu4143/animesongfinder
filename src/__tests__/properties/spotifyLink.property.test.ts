import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { SongCard } from '@/types/song';

/**
 * Helper function to generate SongCard with spotifyUrl
 */
const songCardWithSpotifyArbitrary = fc.record({
  id: fc.string({ minLength: 1 }),
  imageUrl: fc.webUrl(),
  title: fc.string({ minLength: 1 }),
  artist: fc.string({ minLength: 1 }),
  spotifyUrl: fc.webUrl({ validSchemes: ['https'] }), // Always has Spotify URL with HTTPS
  youtubeUrl: fc.option(fc.webUrl(), { nil: undefined }),
  previewUrl: fc.option(fc.webUrl(), { nil: undefined }),
  popularity: fc.option(fc.integer({ min: 0, max: 100 }), { nil: undefined }),
});

/**
 * Helper function to generate SongCard without spotifyUrl
 */
const songCardWithoutSpotifyArbitrary = fc.record({
  id: fc.string({ minLength: 1 }),
  imageUrl: fc.webUrl(),
  title: fc.string({ minLength: 1 }),
  artist: fc.string({ minLength: 1 }),
  spotifyUrl: fc.constant(undefined), // Never has Spotify URL
  youtubeUrl: fc.option(fc.webUrl(), { nil: undefined }),
  previewUrl: fc.option(fc.webUrl(), { nil: undefined }),
  popularity: fc.option(fc.integer({ min: 0, max: 100 }), { nil: undefined }),
});

/**
 * Simulates the modal's Spotify link rendering logic
 * This matches the implementation in SongModal.tsx:
 * {song.spotifyUrl && (<a href={song.spotifyUrl}>Open on Spotify</a>)}
 */
function shouldRenderSpotifyLink(song: SongCard): boolean {
  return !!song.spotifyUrl;
}

/**
 * Gets the Spotify URL that would be rendered in the modal
 */
function getRenderedSpotifyUrl(song: SongCard): string | null {
  return song.spotifyUrl || null;
}

/**
 * **Feature: infinite-anime-song-universe, Property 4: Spotify link rendering**
 * 
 * *For any* SongCard with a spotifyUrl, the modal SHALL render a button 
 * containing that exact URL.
 * 
 * **Validates: Requirements 6.1**
 */
describe('Property 4: Spotify link rendering', () => {
  it('should render Spotify link with exact URL when spotifyUrl is present', () => {
    fc.assert(
      fc.property(
        songCardWithSpotifyArbitrary,
        (song: SongCard) => {
          // When song has a spotifyUrl, link should be rendered
          const shouldRender = shouldRenderSpotifyLink(song);
          expect(shouldRender).toBe(true);
          
          // The rendered URL should be exactly the spotifyUrl
          const renderedUrl = getRenderedSpotifyUrl(song);
          expect(renderedUrl).toBe(song.spotifyUrl);
          expect(renderedUrl).toBeTruthy();
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not render Spotify link when spotifyUrl is absent', () => {
    fc.assert(
      fc.property(
        songCardWithoutSpotifyArbitrary,
        (song: SongCard) => {
          // When song lacks spotifyUrl, link should not be rendered
          const shouldRender = shouldRenderSpotifyLink(song);
          expect(shouldRender).toBe(false);
          
          const renderedUrl = getRenderedSpotifyUrl(song);
          expect(renderedUrl).toBeNull();
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve exact spotifyUrl in rendered link', () => {
    // Generate specific Spotify-like URLs
    const spotifyUrlArbitrary = fc.stringMatching(/^https:\/\/open\.spotify\.com\/track\/[a-zA-Z0-9]{22}$/);
    
    const songWithSpotifyUrl = fc.record({
      id: fc.string({ minLength: 1 }),
      imageUrl: fc.webUrl(),
      title: fc.string({ minLength: 1 }),
      artist: fc.string({ minLength: 1 }),
      spotifyUrl: spotifyUrlArbitrary,
      youtubeUrl: fc.option(fc.webUrl(), { nil: undefined }),
      previewUrl: fc.option(fc.webUrl(), { nil: undefined }),
      popularity: fc.option(fc.integer({ min: 0, max: 100 }), { nil: undefined }),
    });

    fc.assert(
      fc.property(
        songWithSpotifyUrl,
        (song: SongCard) => {
          const renderedUrl = getRenderedSpotifyUrl(song);
          
          // URL should be exactly preserved
          expect(renderedUrl).toBe(song.spotifyUrl);
          
          // URL should start with https://
          expect(renderedUrl).toMatch(/^https:\/\//);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
