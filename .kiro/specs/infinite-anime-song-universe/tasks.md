# Implementation Plan

- [x] 1. Initialize Next.js project with dependencies





  - Create Next.js project with TypeScript and Tailwind CSS
  - Install dependencies: three, @react-three/fiber, @react-three/drei, lucide-react, clsx, tailwind-merge, class-variance-authority
  - Install dev dependencies: vitest, @testing-library/react, fast-check, @types/three
  - Configure Tailwind with custom colors (#000000, #31b8c6, #ffffff)
  - Create .env.local template for Spotify credentials
  - _Requirements: 10.1, 10.2, 10.3_

- [x] 2. Implement core data types and utility functions





  - [x] 2.1 Create SongCard type and validation utilities


    - Define SongCard interface in types/song.ts
    - Implement validateSongCard function to filter invalid entries
    - _Requirements: 9.3_

  - [x] 2.2 Write property test for Spotify response transformation

    - **Property 10: Spotify response transformation**
    - **Validates: Requirements 9.3**
  - [x] 2.3 Implement YouTube URL generation utility


    - Create generateYouTubeUrl function that URL-encodes title and artist
    - Ensure HTTPS protocol is used
    - _Requirements: 6.2, 6.3_

  - [x] 2.4 Write property tests for URL generation

    - **Property 5: YouTube URL generation**
    - **Property 6: External URL protocol**
    - **Validates: Requirements 6.2, 6.3**

  - [x] 2.5 Implement favorites localStorage utilities

    - Create getFavorites, addFavorite, removeFavorite, isFavorite functions
    - Handle JSON parse/stringify with error handling
    - _Requirements: 8.2, 8.4_
  - [x] 2.6 Write property test for favorites round-trip


    - **Property 8: Favorites round-trip**
    - **Validates: Requirements 8.2, 8.4**

  - [x] 2.7 Implement random song selection utility

    - Create selectRandomSong function with optional popularity weighting
    - _Requirements: 7.1, 7.3_
  - [x] 2.8 Write property test for random selection


    - **Property 7: Random selection validity**
    - **Validates: Requirements 7.1**

- [x] 3. Checkpoint





  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Implement Spotify API integration





  - [x] 4.1 Create Spotify authentication utility

    - Implement Client Credentials flow in lib/spotify.ts
    - Cache access token with expiry timestamp
    - _Requirements: 9.1, 9.4_

  - [x] 4.2 Create API route for Spotify search

    - Implement /api/spotify-search/route.ts
    - Query Spotify with anime-related search terms
    - Transform SpotifyTrack responses to SongCard format
    - _Requirements: 9.2, 9.3, 9.5_

  - [x] 4.3 Write unit tests for Spotify transformation

    - Test transformSpotifyTrack function with various inputs
    - Test error handling for missing fields
    - _Requirements: 9.3_

- [x] 5. Implement 3D scene foundation





  - [x] 5.1 Create main 3D gallery component


    - Set up Canvas with adaptive DPR in components/ui/3d-image-gallery.tsx
    - Configure OrbitControls for camera rotation, zoom, pan
    - _Requirements: 2.1, 2.2, 2.3, 2.4_

  - [x] 5.2 Implement Starfield background

    - Create components/3d/Starfield.tsx using drei Stars
    - Configure particle count, depth, and slow drift animation
    - _Requirements: 1.3_

  - [x] 5.3 Implement SongGrid layout manager

    - Create components/3d/SongGrid.tsx
    - Calculate 3D positions for cards in grid layout
    - Implement frustum culling to limit rendered cards to 40
    - _Requirements: 1.1, 1.5_

  - [x] 5.4 Write property test for card render limit

    - **Property 1: Card render limit**
    - **Validates: Requirements 1.5**

- [x] 6. Implement SongCard 3D component





  - [x] 6.1 Create base SongCard component


    - Implement components/3d/SongCard.tsx with plane geometry
    - Load song artwork as texture
    - Apply billboarding using drei Billboard
    - _Requirements: 1.2, 1.4_

  - [x] 6.2 Implement hover interactions

    - Add hover state with 115% scale
    - Apply teal glow effect (#31b8c6)
    - Implement smooth transitions (200-300ms)
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_
  - [x] 6.3 Implement click handler


    - Emit onClick with song data to parent
    - _Requirements: 4.1_

- [x] 7. Checkpoint





  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Implement SongModal component



  - [x] 8.1 Create modal structure and styling


    - Implement components/ui/SongModal.tsx as HTML overlay
    - Apply glassmorphism styling (backdrop-blur, bg-white/5)
    - Add macOS-style close button in top-left
    - _Requirements: 4.4, 4.7, 10.4, 10.5_

  - [x] 8.2 Implement modal content display

    - Render high-res artwork, title, artist
    - Implement 3D tilt effect on mouse move
    - _Requirements: 4.2, 4.3, 4.5_
  - [x] 8.3 Write property test for modal content completeness


    - **Property 2: Modal content completeness**

    - **Validates: Requirements 4.2, 4.3**

  - [x] 8.4 Implement audio preview playback
    - Add audio element with preview URL
    - Implement play/pause toggle
    - Show/hide Play Preview button based on previewUrl availability
    - Stop audio on modal close
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_
  - [x] 8.5 Write property test for preview button visibility


    - **Property 3: Preview button visibility**


    - **Validates: Requirements 5.1**
  - [x] 8.6 Implement external links
    - Add Open on Spotify button (conditional on spotifyUrl)
    - Add Open on YouTube Music button with generated URL
    - Ensure all links open in new tab with HTTPS
    - _Requirements: 6.1, 6.2, 6.3_
  - [x] 8.7 Write property test for Spotify link rendering



    - **Property 4: Spotify link rendering**
    - **Validates: Requirements 6.1**
  - [x] 8.8 Implement favorites functionality

    - Add favorites toggle button
    - Display correct state based on isFavorite
    - Call onToggleFavorite on click
    - _Requirements: 8.1, 8.3_

  - [x] 8.9 Write property test for favorites button state


    - **Property 9: Favorites button state**
    - **Validates: Requirements 8.1, 8.3**

  - [x] 8.10 Implement keyboard controls

    - Close modal on ESC key press
    - _Requirements: 4.6_

- [x] 9. Implement main page and integration





  - [x] 9.1 Create app layout


    - Set up app/layout.tsx with Inter/Outfit fonts
    - Configure global CSS with theme colors
    - _Requirements: 10.1, 10.2, 10.3, 10.6_

  - [x] 9.2 Create landing page

    - Implement app/page.tsx
    - Fetch initial song data from API
    - Render 3d-image-gallery component
    - _Requirements: 1.1_

  - [x] 9.3 Implement Random Song button





    - Add floating Random button to UI
    - Call selectRandomSong and open modal

    - _Requirements: 7.1, 7.2_
  - [x] 9.4 Wire up state management
    - Manage selected song state
    - Manage favorites state with localStorage sync
    - _Requirements: 8.4_

- [x] 10. Final Checkpoint





  - Ensure all tests pass, ask the user if questions arise.
