import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { getFavorites, addFavorite, removeFavorite, isFavorite } from '@/lib/favorites';

// Mock localStorage for testing
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(global, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

/**
 * **Feature: infinite-anime-song-universe, Property 8: Favorites round-trip**
 * 
 * *For any* song ID added to favorites, retrieving favorites from localStorage 
 * SHALL include that song ID. Conversely, removing a song ID and retrieving 
 * SHALL not include that ID.
 * 
 * **Validates: Requirements 8.2, 8.4**
 */
describe('Property 8: Favorites round-trip', () => {
  beforeEach(() => {
    localStorageMock.clear();
  });

  it('should include added song IDs when retrieving favorites', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }),
        (songId) => {
          // Clear before each test
          localStorageMock.clear();

          // Add the song to favorites
          addFavorite(songId);

          // Retrieve favorites
          const favorites = getFavorites();

          // The song ID should be in favorites
          expect(favorites).toContain(songId);
          expect(isFavorite(songId)).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not include removed song IDs when retrieving favorites', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }),
        (songId) => {
          // Clear before each test
          localStorageMock.clear();

          // Add then remove the song
          addFavorite(songId);
          removeFavorite(songId);

          // Retrieve favorites
          const favorites = getFavorites();

          // The song ID should NOT be in favorites
          expect(favorites).not.toContain(songId);
          expect(isFavorite(songId)).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle multiple song IDs correctly', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1 }), { minLength: 1, maxLength: 20 }),
        (songIds) => {
          // Clear before each test
          localStorageMock.clear();

          // Add all song IDs
          const uniqueIds = Array.from(new Set(songIds));
          uniqueIds.forEach(id => addFavorite(id));

          // All should be in favorites
          const favorites = getFavorites();
          uniqueIds.forEach(id => {
            expect(favorites).toContain(id);
          });

          // Remove first one
          if (uniqueIds.length > 0) {
            removeFavorite(uniqueIds[0]);
            const updatedFavorites = getFavorites();
            expect(updatedFavorites).not.toContain(uniqueIds[0]);
            
            // Others should still be there
            uniqueIds.slice(1).forEach(id => {
              expect(updatedFavorites).toContain(id);
            });
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
