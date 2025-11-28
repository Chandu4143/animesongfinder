/**
 * YouTube Music URL generation utilities
 */

const YOUTUBE_MUSIC_SEARCH_BASE = 'https://music.youtube.com/search';

/**
 * Generates a YouTube Music search URL for a song
 * @param title - The song title
 * @param artist - The artist name
 * @returns HTTPS URL for YouTube Music search
 */
export function generateYouTubeUrl(title: string, artist: string): string {
  const query = `${title} ${artist}`;
  const encodedQuery = encodeURIComponent(query);
  return `${YOUTUBE_MUSIC_SEARCH_BASE}?q=${encodedQuery}`;
}
