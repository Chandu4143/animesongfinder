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
  'japanese anime song',
  'anime theme song',
  'アニメ主題歌',
  'anime soundtrack',
  'j-anime music',
  'naruto opening theme',
  'one piece opening theme',
  'attack on titan ost',
  'demon slayer kimetsu',
  'jujutsu kaisen opening',
  'my hero academia theme',
  'spy x family ost',
  'chainsaw man opening',
  'bleach opening theme',
  'dragon ball z theme',
  'sailor moon opening',
  'evangelion soundtrack',
  'studio ghibli soundtrack',
  'sword art online theme',
  'tokyo ghoul unravel',
  'death note opening',
  'fullmetal alchemist brotherhood',
  'hunter x hunter departure',
  'cowboy bebop tank',
  'vinland saga theme',
  'mob psycho 100 theme',
  'black clover opening',
  'fairy tail opening',
  'one punch man theme',
  'steins gate opening',
  'code geass opening',
  'gurren lagann theme',
  'your name soundtrack',
  'weathering with you ost',
  'violet evergarden ost',
  'made in abyss ost',
  're zero opening',
  'konosuba opening',
  'overlord opening',
  'shield hero opening',
  'mushoku tensei ost',
  'bocchi the rock',
  'oshi no ko idol',
  'frieren ost',
  'solo leveling ost',
];

// Cache for storing fetched tracks
interface TrackCache {
  tracks: SongCard[];
  fetchedAt: number;
}

let trackCache: TrackCache | null = null;
const CACHE_DURATION_MS = 5 * 60 * 1000; // 5 minutes cache

/**
 * GET /api/spotify-search
 * Searches Spotify for anime-related tracks and returns them as SongCards
 * Uses caching to avoid slow repeated API calls
 */
export async function GET(request: Request): Promise<NextResponse<SpotifySearchResponse>> {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 50);
    const forceRefresh = searchParams.get('refresh') === 'true';

    // Single query mode - no caching
    if (query) {
      const accessToken = await getSpotifyAccessToken();
      const tracks = await searchSpotify(query, limit, accessToken);
      return NextResponse.json({ tracks });
    }

    // Multi-query mode: use cache if available and not expired
    if (!forceRefresh && trackCache && (Date.now() - trackCache.fetchedAt) < CACHE_DURATION_MS) {
      // Return shuffled cached tracks for variety
      const shuffled = [...trackCache.tracks].sort(() => Math.random() - 0.5);
      console.log(`Returning ${shuffled.length} cached tracks`);
      return NextResponse.json({ tracks: shuffled });
    }

    // Fetch fresh data
    const accessToken = await getSpotifyAccessToken();
    const allTracks = await fetchAllAnimeTracks(accessToken);
    
    // Update cache
    trackCache = {
      tracks: allTracks,
      fetchedAt: Date.now(),
    };

    // Return shuffled for variety
    const shuffled = [...allTracks].sort(() => Math.random() - 0.5);
    return NextResponse.json({ tracks: shuffled });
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
 * Fetches tracks from multiple search terms in parallel batches
 * Uses batching to avoid overwhelming the API while still being fast
 */
async function fetchAllAnimeTracks(accessToken: string): Promise<SongCard[]> {
  const seenIds = new Set<string>();
  const allTracks: SongCard[] = [];
  
  // Shuffle and pick search terms
  const shuffledTerms = [...ANIME_SEARCH_TERMS].sort(() => Math.random() - 0.5);
  const termsToUse = shuffledTerms.slice(0, 10); // Reduced from 15 to 10 for speed
  
  // Process in batches of 5 for better performance
  const BATCH_SIZE = 5;
  for (let i = 0; i < termsToUse.length; i += BATCH_SIZE) {
    const batch = termsToUse.slice(i, i + BATCH_SIZE);
    const results = await Promise.all(
      batch.map(term => searchSpotify(term, 50, accessToken))
    );
    
    for (const tracks of results) {
      for (const track of tracks) {
        if (!seenIds.has(track.id)) {
          seenIds.add(track.id);
          allTracks.push(track);
        }
      }
    }
  }
  
  console.log(`Fetched ${allTracks.length} unique tracks from ${termsToUse.length} search terms`);
  return allTracks;
}

/**
 * Checks if a track is likely a Japanese anime song
 */
function isJapaneseAnimeSong(track: SpotifyTrack): boolean {
  const title = track.name.toLowerCase();
  const artist = track.artists.map(a => a.name.toLowerCase()).join(' ');
  const album = track.album.name.toLowerCase();
  const combined = `${title} ${artist} ${album}`;
  
  // Japanese character detection
  const hasJapanese = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(
    track.name + track.artists.map(a => a.name).join('') + track.album.name
  );
  
  const animeKeywords = [
    'anime', 'opening', 'ending', 'ost', 'soundtrack', 'theme',
    'op', 'ed', 'insert song', 'アニメ', '主題歌', 'オープニング', 'エンディング',
    'naruto', 'one piece', 'bleach', 'dragon ball', 'attack on titan', 'shingeki',
    'demon slayer', 'kimetsu', 'jujutsu', 'my hero academia', 'boku no hero',
    'spy x family', 'chainsaw man', 'tokyo ghoul', 'death note', 'fullmetal',
    'hunter x hunter', 'evangelion', 'ghibli', 'sword art online', 'sao',
    'konosuba', 're:zero', 'overlord', 'shield hero', 'mushoku', 'frieren',
    'bocchi', 'oshi no ko', 'solo leveling', 'jojo', 'mob psycho', 'one punch',
    'steins gate', 'code geass', 'gurren lagann', 'cowboy bebop', 'vinland',
    'violet evergarden', 'made in abyss', 'your name', 'kimi no na wa',
    'weathering with you', 'tenki no ko', 'fairy tail', 'black clover',
  ];
  
  const hasAnimeKeyword = animeKeywords.some(keyword => combined.includes(keyword));
  
  const japaneseArtists = [
    'lisa', 'yoasobi', 'ado', 'aimer', 'eve', 'kenshi yonezu', 'radwimps',
    'linked horizon', 'man with a mission', 'uverworld', 'flow', 'asian kung-fu',
    'bump of chicken', 'spyair', 'blue encount', 'kana-boon', 'unison square',
    'mrs. green apple', 'official hige dandism', 'king gnu', 'yorushika',
    'zutomayo', 'vaundy', 'creepy nuts', 'amazarashi', 'myth & roid',
    'hiroyuki sawano', 'yuki kajiura', 'joe hisaishi', 'kevin penkin',
    'masayoshi soken', 'kohta yamamoto', 'sawano', 'kajiura',
  ];
  
  const hasJapaneseArtist = japaneseArtists.some(name => artist.includes(name));
  
  return hasJapanese || hasAnimeKeyword || hasJapaneseArtist;
}

/**
 * Helper function to search Spotify for a single query
 */
async function searchSpotify(query: string, limit: number, accessToken: string): Promise<SongCard[]> {
  const searchUrl = new URL('https://api.spotify.com/v1/search');
  searchUrl.searchParams.set('q', query);
  searchUrl.searchParams.set('type', 'track');
  searchUrl.searchParams.set('limit', limit.toString());
  searchUrl.searchParams.set('market', 'JP');

  const response = await fetch(searchUrl.toString(), {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    console.error('Spotify search failed for query:', query, response.status);
    return [];
  }

  const data = await response.json();
  const spotifyTracks: SpotifyTrack[] = data.tracks?.items || [];

  return spotifyTracks
    .filter(isJapaneseAnimeSong)
    .map(transformSpotifyTrack)
    .filter((track): track is SongCard => track !== null)
    .map(track => ({
      ...track,
      youtubeUrl: generateYouTubeUrl(track.title, track.artist),
    }));
}
