'use client';

import { useEffect, useState, useCallback } from 'react';
import { Shuffle, RefreshCw } from 'lucide-react';
import { ThreeDImageGallery } from '@/components/ui/3d-image-gallery';
import { SongModal } from '@/components/ui/SongModal';
import { SongCard } from '@/types/song';
import { selectRandomSong } from '@/lib/random';
import { getFavorites, addFavorite, removeFavorite, isFavorite } from '@/lib/favorites';

/**
 * Main landing page for Infinite Anime Song Universe
 * 
 * Requirements: 1.1, 7.1, 7.2, 8.4
 */
export default function Home() {
  // Song data state
  const [songs, setSongs] = useState<SongCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal state - Requirement 4.1
  const [selectedSong, setSelectedSong] = useState<SongCard | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Favorites state - Requirement 8.4
  const [favorites, setFavorites] = useState<string[]>([]);

  // Load favorites from localStorage on mount - Requirement 8.4
  useEffect(() => {
    setFavorites(getFavorites());
  }, []);

  // Fetch songs from API
  const fetchSongs = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await fetch('/api/spotify-search');
      
      if (!response.ok) {
        throw new Error('Failed to fetch songs');
      }
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      setSongs(data.tracks || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch initial song data from API - Requirement 1.1
  useEffect(() => {
    fetchSongs();
  }, [fetchSongs]);

  // Handle song card click - opens modal
  const handleSongClick = useCallback((song: SongCard) => {
    setSelectedSong(song);
    setIsModalOpen(true);
  }, []);

  // Handle modal close
  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedSong(null);
  }, []);

  // Handle random song selection - Requirements 7.1, 7.2
  const handleRandomSong = useCallback(() => {
    const randomSong = selectRandomSong(songs, true); // Use popularity weighting
    if (randomSong) {
      setSelectedSong(randomSong);
      setIsModalOpen(true);
    }
  }, [songs]);

  // Handle favorites toggle - Requirement 8.4
  const handleToggleFavorite = useCallback((songId: string) => {
    if (isFavorite(songId)) {
      removeFavorite(songId);
      setFavorites(prev => prev.filter(id => id !== songId));
    } else {
      addFavorite(songId);
      setFavorites(prev => [...prev, songId]);
    }
  }, []);

  // Check if selected song is favorite
  const isSelectedSongFavorite = selectedSong ? favorites.includes(selectedSong.id) : false;

  // Loading state
  if (isLoading) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-foreground/70 font-outfit">Loading anime songs...</p>
        </div>
      </main>
    );
  }

  // Error state
  if (error) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center p-8 glass rounded-mac max-w-md">
          <h2 className="text-xl font-outfit font-bold text-foreground mb-2">Oops!</h2>
          <p className="text-foreground/70 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-accent hover:bg-accent/80 text-white rounded-mac transition-smooth"
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen h-screen bg-background relative overflow-hidden">
      {/* 3D Gallery - Requirement 1.1 */}
      <ThreeDImageGallery songs={songs} onSongClick={handleSongClick} />

      {/* Bottom buttons */}
      <div className="fixed bottom-8 right-8 z-40 flex items-center gap-3">
        {/* Reload Button */}
        <button
          onClick={fetchSongs}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-3 bg-white/10 hover:bg-white/20 disabled:bg-white/5 text-white font-outfit font-semibold rounded-mac shadow-lg backdrop-blur-sm transition-smooth"
          aria-label="Reload songs"
        >
          <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
        </button>

        {/* Random Song Button - Requirements 7.1, 7.2 */}
        <button
          onClick={handleRandomSong}
          disabled={songs.length === 0}
          className="flex items-center gap-2 px-6 py-3 bg-accent hover:bg-accent/80 disabled:bg-accent/50 text-white font-outfit font-semibold rounded-mac shadow-lg neon-glow transition-smooth"
          aria-label="Discover random song"
        >
          <Shuffle className="w-5 h-5" />
          <span>Random Song</span>
        </button>
      </div>

      {/* Song Modal */}
      <SongModal
        song={selectedSong}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        isFavorite={isSelectedSongFavorite}
        onToggleFavorite={handleToggleFavorite}
      />
    </main>
  );
}
