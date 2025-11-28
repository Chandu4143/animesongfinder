/**
 * Core data type for song information
 */
export interface SongCard {
  id: string;
  imageUrl: string;
  title: string;
  artist: string;
  spotifyUrl?: string;
  youtubeUrl?: string;
  previewUrl?: string;
  popularity?: number;
}

/**
 * Spotify API track response structure
 */
export interface SpotifyTrack {
  id: string;
  name: string;
  artists: Array<{ name: string }>;
  album: {
    name: string;
    images: Array<{ url: string; width: number }>;
  };
  external_urls: { spotify: string };
  preview_url: string | null;
  popularity: number;
}

/**
 * Validates that a SongCard has all required fields with valid values
 */
export function validateSongCard(card: unknown): card is SongCard {
  if (typeof card !== 'object' || card === null) {
    return false;
  }

  const obj = card as Record<string, unknown>;

  return (
    typeof obj.id === 'string' &&
    obj.id.length > 0 &&
    typeof obj.imageUrl === 'string' &&
    obj.imageUrl.length > 0 &&
    typeof obj.title === 'string' &&
    obj.title.length > 0 &&
    typeof obj.artist === 'string' &&
    obj.artist.length > 0
  );
}

/**
 * Filters an array to only include valid SongCard entries
 */
export function filterValidSongCards(cards: unknown[]): SongCard[] {
  return cards.filter(validateSongCard);
}

/**
 * Transforms a Spotify track response into a SongCard
 */
export function transformSpotifyTrack(track: SpotifyTrack): SongCard | null {
  // Validate required fields
  if (!track.id || !track.name || !track.artists?.[0]?.name) {
    return null;
  }

  // Get the best image (prefer 300x300 or closest)
  const images = track.album?.images || [];
  const image = images.find(img => img.width === 300) || images[0];
  
  if (!image?.url) {
    return null;
  }

  return {
    id: track.id,
    title: track.name,
    artist: track.artists[0].name,
    imageUrl: image.url,
    spotifyUrl: track.external_urls?.spotify,
    previewUrl: track.preview_url || undefined,
    popularity: track.popularity,
  };
}
