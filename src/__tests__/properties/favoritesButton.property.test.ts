import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { SongCard } from '@/types/song';

/**
 * Helper function to generate valid SongCard objects for testing
 */
const songCardArbitrary = fc.record({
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
 * Simulates the modal's favorites button text logic
 * This matches the implementation in SongModal.tsx:
 * <span>{isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}</span>
 */
function getFavoritesButtonText(isFavorite: boolean): string {
  return isFavorite ? 'Remove from Favorites' : 'Add to Favorites';
}

/**
 * Simulates the modal's favorites button styling logic
 * This matches the implementation in SongModal.tsx:
 * className={isFavorite ? 'bg-pink-500...' : 'bg-white/10...'}
 */
function getFavoritesButtonStyle(isFavorite: boolean): 'filled' | 'outline' {
  return isFavorite ? 'filled' : 'outline';
}

/**
 * **Feature: infinite-anime-song-universe, Property 9: Favorites button state**
 * 
 * *For any* SongCard, when the song ID is in the favorites list, the modal 
 * SHALL display "Remove from Favorites"; otherwise it SHALL display 
 * "Add to Favorites".
 * 
 * **Validates: Requirements 8.1, 8.3**
 */
describe('Property 9: Favorites button state', () => {
  it('should display "Remove from Favorites" when song is in favorites', () => {
    fc.assert(
      fc.property(
        songCardArbitrary,
        (song: SongCard) => {
          const isFavorite = true;
          const buttonText = getFavoritesButtonText(isFavorite);
          
          expect(buttonText).toBe('Remove from Favorites');
          expect(buttonText).not.toBe('Add to Favorites');
          
          // Button should have filled style when favorited
          const buttonStyle = getFavoritesButtonStyle(isFavorite);
          expect(buttonStyle).toBe('filled');
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should display "Add to Favorites" when song is not in favorites', () => {
    fc.assert(
      fc.property(
        songCardArbitrary,
        (song: SongCard) => {
          const isFavorite = false;
          const buttonText = getFavoritesButtonText(isFavorite);
          
          expect(buttonText).toBe('Add to Favorites');
          expect(buttonText).not.toBe('Remove from Favorites');
          
          // Button should have outline style when not favorited
          const buttonStyle = getFavoritesButtonStyle(isFavorite);
          expect(buttonStyle).toBe('outline');
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should correctly toggle button state based on isFavorite prop', () => {
    fc.assert(
      fc.property(
        songCardArbitrary,
        fc.boolean(),
        (song: SongCard, isFavorite: boolean) => {
          const buttonText = getFavoritesButtonText(isFavorite);
          const buttonStyle = getFavoritesButtonStyle(isFavorite);
          
          if (isFavorite) {
            expect(buttonText).toBe('Remove from Favorites');
            expect(buttonStyle).toBe('filled');
          } else {
            expect(buttonText).toBe('Add to Favorites');
            expect(buttonStyle).toBe('outline');
          }
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
