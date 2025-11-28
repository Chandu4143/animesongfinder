import { describe, it, expect } from 'vitest';
import { transformSpotifyTrack, SpotifyTrack } from '@/types/song';

describe('transformSpotifyTrack', () => {
  // Valid track fixture
  const validTrack: SpotifyTrack = {
    id: 'track123',
    name: 'Gurenge',
    artists: [{ name: 'LiSA' }],
    album: {
      images: [
        { url: 'https://example.com/large.jpg', width: 640 },
        { url: 'https://example.com/medium.jpg', width: 300 },
        { url: 'https://example.com/small.jpg', width: 64 },
      ],
    },
    external_urls: { spotify: 'https://open.spotify.com/track/track123' },
    preview_url: 'https://p.scdn.co/preview.mp3',
    popularity: 85,
  };

  it('should transform a valid Spotify track to SongCard', () => {
    const result = transformSpotifyTrack(validTrack);

    expect(result).not.toBeNull();
    expect(result?.id).toBe('track123');
    expect(result?.title).toBe('Gurenge');
    expect(result?.artist).toBe('LiSA');
    expect(result?.imageUrl).toBe('https://example.com/medium.jpg'); // Prefers 300px
    expect(result?.spotifyUrl).toBe('https://open.spotify.com/track/track123');
    expect(result?.previewUrl).toBe('https://p.scdn.co/preview.mp3');
    expect(result?.popularity).toBe(85);
  });

  it('should prefer 300px image when available', () => {
    const result = transformSpotifyTrack(validTrack);
    expect(result?.imageUrl).toBe('https://example.com/medium.jpg');
  });

  it('should fall back to first image when 300px not available', () => {
    const trackWithoutMedium: SpotifyTrack = {
      ...validTrack,
      album: {
        images: [
          { url: 'https://example.com/large.jpg', width: 640 },
          { url: 'https://example.com/small.jpg', width: 64 },
        ],
      },
    };

    const result = transformSpotifyTrack(trackWithoutMedium);
    expect(result?.imageUrl).toBe('https://example.com/large.jpg');
  });


  describe('error handling for missing fields', () => {
    it('should return null when id is missing', () => {
      const trackWithoutId = { ...validTrack, id: '' };
      expect(transformSpotifyTrack(trackWithoutId)).toBeNull();
    });

    it('should return null when name is missing', () => {
      const trackWithoutName = { ...validTrack, name: '' };
      expect(transformSpotifyTrack(trackWithoutName)).toBeNull();
    });

    it('should return null when artists array is empty', () => {
      const trackWithoutArtists = { ...validTrack, artists: [] };
      expect(transformSpotifyTrack(trackWithoutArtists)).toBeNull();
    });

    it('should return null when first artist has no name', () => {
      const trackWithEmptyArtist = { ...validTrack, artists: [{ name: '' }] };
      expect(transformSpotifyTrack(trackWithEmptyArtist)).toBeNull();
    });

    it('should return null when album has no images', () => {
      const trackWithoutImages: SpotifyTrack = {
        ...validTrack,
        album: { images: [] },
      };
      expect(transformSpotifyTrack(trackWithoutImages)).toBeNull();
    });

    it('should return null when image has no URL', () => {
      const trackWithBadImage: SpotifyTrack = {
        ...validTrack,
        album: { images: [{ url: '', width: 300 }] },
      };
      expect(transformSpotifyTrack(trackWithBadImage)).toBeNull();
    });
  });

  describe('optional fields handling', () => {
    it('should handle null preview_url', () => {
      const trackWithoutPreview: SpotifyTrack = {
        ...validTrack,
        preview_url: null,
      };

      const result = transformSpotifyTrack(trackWithoutPreview);
      expect(result?.previewUrl).toBeUndefined();
    });

    it('should handle missing external_urls', () => {
      const trackWithoutSpotifyUrl: SpotifyTrack = {
        ...validTrack,
        external_urls: { spotify: '' },
      };

      const result = transformSpotifyTrack(trackWithoutSpotifyUrl);
      expect(result?.spotifyUrl).toBe('');
    });
  });
});
