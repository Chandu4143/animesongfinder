/**
 * Spotify API authentication and utilities
 * Implements Client Credentials flow with token caching
 */

// Token cache structure
interface TokenCache {
  accessToken: string;
  expiresAt: number; // Unix timestamp in milliseconds
}

// Module-level token cache
let tokenCache: TokenCache | null = null;

/**
 * Gets a valid Spotify access token using Client Credentials flow
 * Caches the token and returns cached version if still valid
 */
export async function getSpotifyAccessToken(): Promise<string> {
  // Check if we have a valid cached token (with 60s buffer)
  if (tokenCache && tokenCache.expiresAt > Date.now() + 60000) {
    return tokenCache.accessToken;
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('Spotify credentials not configured. Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET environment variables.');
  }

  // Encode credentials for Basic auth
  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Spotify authentication failed: ${response.status} ${errorText}`);
  }

  const data = await response.json();

  // Cache the token with expiry timestamp
  tokenCache = {
    accessToken: data.access_token,
    expiresAt: Date.now() + (data.expires_in * 1000),
  };

  return tokenCache.accessToken;
}

/**
 * Clears the token cache (useful for testing or forced re-auth)
 */
export function clearTokenCache(): void {
  tokenCache = null;
}

/**
 * Checks if the token cache is currently valid
 */
export function isTokenCacheValid(): boolean {
  return tokenCache !== null && tokenCache.expiresAt > Date.now() + 60000;
}
