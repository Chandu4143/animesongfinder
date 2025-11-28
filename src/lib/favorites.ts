/**
 * Favorites localStorage utilities
 */

const FAVORITES_KEY = 'anime-song-favorites';

/**
 * Retrieves all favorite song IDs from localStorage
 * @returns Array of song IDs
 */
export function getFavorites(): string[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const stored = localStorage.getItem(FAVORITES_KEY);
    if (!stored) {
      return [];
    }
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) {
      return [];
    }
    // Filter to ensure all items are strings
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

/**
 * Adds a song ID to favorites
 * @param songId - The song ID to add
 */
export function addFavorite(songId: string): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    const favorites = getFavorites();
    if (!favorites.includes(songId)) {
      favorites.push(songId);
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    }
  } catch {
    // Silently fail if localStorage is unavailable
  }
}

/**
 * Removes a song ID from favorites
 * @param songId - The song ID to remove
 */
export function removeFavorite(songId: string): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    const favorites = getFavorites();
    const filtered = favorites.filter(id => id !== songId);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(filtered));
  } catch {
    // Silently fail if localStorage is unavailable
  }
}

/**
 * Checks if a song ID is in favorites
 * @param songId - The song ID to check
 * @returns true if the song is in favorites
 */
export function isFavorite(songId: string): boolean {
  return getFavorites().includes(songId);
}
