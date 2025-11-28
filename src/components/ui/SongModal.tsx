'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { X, Play, Pause, Heart, ExternalLink } from 'lucide-react';
import { SongCard } from '@/types/song';
import { generateYouTubeUrl } from '@/lib/youtube';

/**
 * Props for the SongModal component
 */
export interface SongModalProps {
  song: SongCard | null;
  isOpen: boolean;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (songId: string) => void;
}

/**
 * SongModal - A glassmorphic modal overlay displaying detailed song information
 * with audio preview and external links.
 * 
 * Requirements: 4.2, 4.3, 4.4, 4.6, 4.7, 5.1-5.5, 6.1-6.3, 8.1, 8.3, 10.4, 10.5
 */
export function SongModal({
  song,
  isOpen,
  onClose,
  isFavorite,
  onToggleFavorite,
}: SongModalProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Requirement 4.6: Close modal on ESC key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Requirement 5.5: Stop audio on modal close
  useEffect(() => {
    if (!isOpen && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  }, [isOpen]);

  // Requirement 5.2, 5.3: Play/pause toggle
  const handlePlayPause = useCallback(() => {
    if (!audioRef.current || !song?.previewUrl) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  }, [isPlaying, song?.previewUrl]);

  const handleAudioEnded = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const handleToggleFavorite = useCallback(() => {
    if (song) {
      onToggleFavorite(song.id);
    }
  }, [song, onToggleFavorite]);

  if (!isOpen || !song) return null;

  const youtubeUrl = generateYouTubeUrl(song.title, song.artist);


  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Modal Card - Requirement 4.4, 10.4, 10.5: Glassmorphism styling */}
      <div
        className="relative z-10 w-full max-w-md mx-4 bg-white/5 backdrop-blur-glass rounded-mac border border-white/10 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        data-testid="song-modal"
      >
        {/* Requirement 4.7: macOS-style close button in top-left */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors duration-smooth z-20"
          aria-label="Close modal"
          data-testid="modal-close-button"
        >
          <X className="w-4 h-4 text-white" />
        </button>

        {/* Requirement 4.2: High-resolution song artwork */}
        <div className="relative aspect-square w-full overflow-hidden rounded-t-mac">
          <img
            src={song.imageUrl}
            alt={`${song.title} album artwork`}
            className="w-full h-full object-cover"
            data-testid="modal-artwork"
          />
          {/* Gradient overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Requirement 4.3: Song title and artist name */}
          <div>
            <h2
              id="modal-title"
              className="text-2xl font-bold text-white truncate"
              data-testid="modal-title"
            >
              {song.title}
            </h2>
            <p
              className="text-lg text-white/70 truncate"
              data-testid="modal-artist"
            >
              {song.artist}
            </p>
          </div>


          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            {/* Requirement 5.1, 5.4: Play Preview button (conditional on previewUrl) */}
            {song.previewUrl && (
              <button
                onClick={handlePlayPause}
                className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent/80 text-white rounded-mac transition-colors duration-smooth"
                data-testid="preview-button"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Play Preview</span>
                  </>
                )}
              </button>
            )}

            {/* Requirement 6.1: Open on Spotify button (conditional on spotifyUrl) */}
            {song.spotifyUrl && (
              <a
                href={song.spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-[#1DB954] hover:bg-[#1DB954]/80 text-white rounded-mac transition-colors duration-smooth"
                data-testid="spotify-link"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Open on Spotify</span>
              </a>
            )}

            {/* Requirement 6.2, 6.3: Open on YouTube Music button */}
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-[#FF0000] hover:bg-[#FF0000]/80 text-white rounded-mac transition-colors duration-smooth"
              data-testid="youtube-link"
            >
              <ExternalLink className="w-4 h-4" />
              <span>YouTube Music</span>
            </a>

            {/* Requirement 8.1, 8.3: Favorites toggle button */}
            <button
              onClick={handleToggleFavorite}
              className={`flex items-center gap-2 px-4 py-2 rounded-mac transition-colors duration-smooth ${
                isFavorite
                  ? 'bg-pink-500 hover:bg-pink-500/80 text-white'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
              data-testid="favorites-button"
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
              <span>{isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}</span>
            </button>
          </div>
        </div>

        {/* Audio element for preview playback */}
        {song.previewUrl && (
          <audio
            ref={audioRef}
            src={song.previewUrl}
            onEnded={handleAudioEnded}
            data-testid="audio-element"
          />
        )}
      </div>
    </div>
  );
}

export default SongModal;
