import { SongCard } from '@/types/song';

/**
 * Selects a random song from an array of songs
 * @param songs - Array of songs to select from
 * @param usePopularityWeighting - If true, weight selection by popularity
 * @returns A randomly selected song, or null if array is empty
 */
export function selectRandomSong(
  songs: SongCard[],
  usePopularityWeighting = false
): SongCard | null {
  if (songs.length === 0) {
    return null;
  }

  if (!usePopularityWeighting) {
    // Simple uniform random selection
    const index = Math.floor(Math.random() * songs.length);
    return songs[index];
  }

  // Weighted selection by popularity
  // Songs with higher popularity have higher chance of being selected
  const weights = songs.map(song => (song.popularity ?? 50) + 1); // +1 to avoid zero weight
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);

  let random = Math.random() * totalWeight;
  
  for (let i = 0; i < songs.length; i++) {
    random -= weights[i];
    if (random <= 0) {
      return songs[i];
    }
  }

  // Fallback to last song (shouldn't happen, but ensures we always return a song)
  return songs[songs.length - 1];
}
