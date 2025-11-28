import { NextResponse } from 'next/server';
import { getSpotifyAccessToken } from '@/lib/spotify';
import { transformSpotifyTrack, SpotifyTrack, SongCard } from '@/types/song';
import { generateYouTubeUrl } from '@/lib/youtube';

/**
 * API route response type
 */
export interface SpotifySearchResponse {
  tracks: SongCard[];
  error?: string;
}

// Anime-related search terms for discovering anime music
const ANIME_SEARCH_TERMS = [
  'anime opening',
  'anime ending',
  'anime ost',
  'japanese anime',
  'anime theme song',
  'アニメ',
  'anime soundtrack',
  'j-anime',
];

/**
 * GET /api/spotify-search
 * Searches Spotify for anime-related tracks and returns them as SongCards
 */
export async function GET(request: Request): Promise<NextResponse<SpotifySearchResponse>> {
  try {
    // Get search query from URL params, or use random anime term
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || getRandomSearchTerm();
    const limit = Math.min(parseInt(searchParams.get('limit') || '40'), 50);

    // Get access token
    const accessToken = await getSpotifyAccessToken();

    // Search Spotify
    const searchUrl = new URL('https://api.spotify.com/v1/search');
    searchUrl.searchParams.set('q', query);
    searchUrl.searchParams.set('type', 'track');
    searchUrl.searchParams.set('limit', limit.toString());
    searchUrl.searchParams.set('market', 'US');

    const response = await fetch(searchUrl.toString(), {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Spotify search failed:', response.status, errorText);
      return NextResponse.json(
        { tracks: [], error: `Spotify search failed: ${response.status}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    const spotifyTracks: SpotifyTrack[] = data.tracks?.items || [];

    // Transform Spotify tracks to SongCards
    const tracks: SongCard[] = spotifyTracks
      .map(transformSpotifyTrack)
      .filter((track): track is SongCard => track !== null)
      .map(track => ({
        ...track,
        // Add YouTube URL for each track
        youtubeUrl: generateYouTubeUrl(track.title, track.artist),
      }));

    return NextResponse.json({ tracks });
  } catch (error) {
    console.error('Spotify search error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { tracks: [], error: message },
      { status: 500 }
    );
  }
}

/**
 * Returns a random anime-related search term
 */
function getRandomSearchTerm(): string {
  const index = Math.floor(Math.random() * ANIME_SEARCH_TERMS.length);
  return ANIME_SEARCH_TERMS[index];
}
