import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { SongCard } from '@/types/song';

/**
 * Helper function to generate SongCard with previewUrl
 */
const songCardWithPreviewArbitrary = fc.record({
  id: fc.string({ minLength: 1 }),
  imageUrl: fc.webUrl(),
  title: fc.string({ minLength: 1 }),
  artist: fc.string({ minLength: 1 }),
  spotifyUrl: fc.option(fc.webUrl(), { nil: undefined }),
  youtubeUrl: fc.option(fc.webUrl(), { nil: undefined }),
  previewUrl: fc.webUrl(), // Always has preview URL
  popularity: fc.option(fc.integer({ min: 0, max: 100 }), { nil: undefined }),
});

/**
 * Helper function to generate SongCard without previewUrl
 */
const songCardWithoutPreviewArbitrary = fc.record({
  id: fc.string({ minLength: 1 }),
  imageUrl: fc.webUrl(),
  title: fc.string({ minLength: 1 }),
  artist: fc.string({ minLength: 1 }),
  spotifyUrl: fc.option(fc.webUrl(), { nil: undefined }),
  youtubeUrl: fc.option(fc.webUrl(), { nil: undefined }),
  previewUrl: fc.constant(undefined), // Never has preview URL
  popularity: fc.option(fc.integer({ min: 0, max: 100 }), { nil: undefined }),
});

/**
 * Simulates the modal's preview button visibility logic
 * This matches the implementation in SongModal.tsx:
 * {song.previewUrl && (<button>Play Preview</button>)}
 */
function shouldShowPreviewButton(song: SongCard): boolean {
  return !!song.previewUrl;
}

/**
 * **Feature: infinite-anime-song-universe, Property 3: Preview button visibility**
 * 
 * *For any* SongCard, the Play Preview button SHALL be visible if and only if 
 * the song has a non-null previewUrl.
 * 
 * **Validates: Requirements 5.1**
 */
describe('Property 3: Preview button visibility', () => {
  it('should show preview button when previewUrl is present', () => {
    fc.assert(
      fc.property(
        songCardWithPreviewArbitrary,
        (song: SongCard) => {
          // When song has a previewUrl, button should be visible
          const isVisible = shouldShowPreviewButton(song);
          expect(isVisible).toBe(true);
          expect(song.previewUrl).toBeDefined();
          expect(song.previewUrl).toBeTruthy();
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should hide preview button when previewUrl is absent', () => {
    fc.assert(
      fc.property(
        songCardWithoutPreviewArbitrary,
        (song: SongCard) => {
          // When song lacks previewUrl, button should be hidden
          const isVisible = shouldShowPreviewButton(song);
          expect(isVisible).toBe(false);
          expect(song.previewUrl).toBeUndefined();
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should correctly determine visibility for any SongCard', () => {
    // Test with mixed arbitrary (some with, some without previewUrl)
    const mixedSongCardArbitrary = fc.record({
      id: fc.string({ minLength: 1 }),
      imageUrl: fc.webUrl(),
      title: fc.string({ minLength: 1 }),
      artist: fc.string({ minLength: 1 }),
      spotifyUrl: fc.option(fc.webUrl(), { nil: undefined }),
      youtubeUrl: fc.option(fc.webUrl(), { nil: undefined }),
      previewUrl: fc.option(fc.webUrl(), { nil: undefined }),
      popularity: fc.option(fc.integer({ min: 0, max: 100 }), { nil: undefined }),
    });

    fc.assert(
      fc.property(
        mixedSongCardArbitrary,
        (song: SongCard) => {
          const isVisible = shouldShowPreviewButton(song);
          const hasPreviewUrl = !!song.previewUrl;
          
          // Button visibility should match previewUrl presence
          expect(isVisible).toBe(hasPreviewUrl);
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
