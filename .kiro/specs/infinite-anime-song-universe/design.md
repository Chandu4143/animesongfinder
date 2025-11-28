# Design Document

## Overview

Infinite Anime Song Universe is a Next.js web application that renders an immersive 3D music discovery experience using React Three Fiber and Three.js. The application fetches anime song data from Spotify's API via server-side routes and presents them as interactive floating cards in a WebGL-rendered starfield. Users interact through camera controls, hover effects, and click-to-open modals with audio playback capabilities.

## Architecture

The application follows a client-server architecture with clear separation between:

1. **3D Rendering Layer** - React Three Fiber canvas managing WebGL scene, camera, and 3D objects
2. **UI Layer** - React components for modal overlays, buttons, and controls
3. **Data Layer** - Server-side API routes handling Spotify authentication and data fetching
4. **State Layer** - React state and localStorage for favorites persistence

```mermaid
graph TB
    subgraph Client
        UI[UI Components]
        R3F[React Three Fiber Canvas]
        State[React State]
        LS[localStorage]
    end
    
    subgraph Server
        API[/api/spotify-search]
        Auth[Spotify Auth]
    end
    
    subgraph External
        Spotify[Spotify API]
        YouTube[YouTube Music]
    end
    
    UI --> R3F
    UI --> State
    State --> LS
    R3F --> State
    UI --> API
    API --> Auth
    Auth --> Spotify
    UI --> YouTube
```

## Components and Interfaces

### Component Hierarchy

```
app/
├── layout.tsx              # Global layout with fonts and theme
├── page.tsx                # Landing page, fetches initial data
└── api/
    └── spotify-search/
        └── route.ts        # Spotify API proxy

components/
├── ui/
│   ├── 3d-image-gallery.tsx  # Main 3D scene orchestrator
│   └── SongModal.tsx         # Detail modal overlay
└── 3d/
    ├── SongCard.tsx          # Individual 3D card
    ├── SongGrid.tsx          # Card layout manager
    └── Starfield.tsx         # Background particles
```

### Key Interfaces

```typescript
// Core data type for song information
interface SongCard {
  id: string;
  imageUrl: string;
  title: string;
  artist: string;
  spotifyUrl?: string;
  youtubeUrl?: string;
  previewUrl?: string;
  popularity?: number;
}

// Props for the 3D card component
interface SongCard3DProps {
  song: SongCard;
  position: [number, number, number];
  onClick: (song: SongCard) => void;
}

// Props for the modal component
interface SongModalProps {
  song: SongCard | null;
  isOpen: boolean;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (songId: string) => void;
}

// Spotify API response transformation
interface SpotifyTrack {
  id: string;
  name: string;
  artists: Array<{ name: string }>;
  album: {
    images: Array<{ url: string; width: number }>;
  };
  external_urls: { spotify: string };
  preview_url: string | null;
  popularity: number;
}

// API route response
interface SpotifySearchResponse {
  tracks: SongCard[];
  error?: string;
}
```

### Component Specifications

#### 3d-image-gallery.tsx
- Sets up R3F Canvas with adaptive DPR
- Configures OrbitControls for camera movement
- Manages selected song state
- Renders Starfield, SongGrid, and conditionally SongModal

#### SongCard.tsx
- Renders plane geometry with song artwork texture
- Implements billboarding via `<Billboard>` from drei
- Handles hover state with useSpring for smooth scaling
- Emits onClick with song data

#### Starfield.tsx
- Uses `<Stars>` from @react-three/drei or custom Points geometry
- Configures count, depth, and fade parameters
- Applies slow rotation animation

#### SongGrid.tsx
- Calculates 3D positions for cards in a grid/cloud layout
- Implements frustum culling to limit rendered cards to 40
- Manages card floating animation

#### SongModal.tsx
- HTML overlay positioned over canvas
- Implements 3D tilt effect using mouse position
- Contains audio element for preview playback
- Manages play/pause state
- Renders action buttons for external links and favorites

## Data Models

### SongCard Schema
```typescript
{
  id: string,           // Spotify track ID
  imageUrl: string,     // Album artwork URL (300x300 preferred)
  title: string,        // Track name
  artist: string,       // Primary artist name
  spotifyUrl?: string,  // Spotify track URL
  youtubeUrl?: string,  // Generated YouTube Music search URL
  previewUrl?: string,  // 30-second preview MP3 URL
  popularity?: number   // 0-100 popularity score for weighted random
}
```

### Favorites Storage Schema
```typescript
// localStorage key: 'anime-song-favorites'
// Value: JSON stringified array of song IDs
string[]
```

### Spotify API Token Cache
```typescript
{
  accessToken: string,
  expiresAt: number  // Unix timestamp
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After analyzing the acceptance criteria, I identified the following redundancies:
- Properties 5.1 and 5.4 are inverses (preview URL present vs absent) - consolidated into one property
- Properties 4.2 and 4.3 both test modal content rendering - combined into one comprehensive property
- Properties 8.2 and 8.4 both test localStorage round-trip - combined into one property

### Properties

**Property 1: Card render limit**
*For any* list of songs of arbitrary length, the number of cards rendered in the 3D scene SHALL never exceed 40.
**Validates: Requirements 1.5**

**Property 2: Modal content completeness**
*For any* SongCard object, when displayed in the modal, the rendered output SHALL contain the song's imageUrl, title, and artist values.
**Validates: Requirements 4.2, 4.3**

**Property 3: Preview button visibility**
*For any* SongCard, the Play Preview button SHALL be visible if and only if the song has a non-null previewUrl.
**Validates: Requirements 5.1**

**Property 4: Spotify link rendering**
*For any* SongCard with a spotifyUrl, the modal SHALL render a button containing that exact URL.
**Validates: Requirements 6.1**

**Property 5: YouTube URL generation**
*For any* SongCard with title and artist, the generated YouTube Music URL SHALL be a valid HTTPS URL containing URL-encoded title and artist.
**Validates: Requirements 6.2**

**Property 6: External URL protocol**
*For any* external URL generated by the system (Spotify or YouTube), the URL SHALL begin with "https://".
**Validates: Requirements 6.3**

**Property 7: Random selection validity**
*For any* non-empty array of SongCards, the random selection function SHALL return a SongCard that exists within that array.
**Validates: Requirements 7.1**

**Property 8: Favorites round-trip**
*For any* song ID added to favorites, retrieving favorites from localStorage SHALL include that song ID. Conversely, removing a song ID and retrieving SHALL not include that ID.
**Validates: Requirements 8.2, 8.4**

**Property 9: Favorites button state**
*For any* SongCard, when the song ID is in the favorites list, the modal SHALL display "Remove from Favorites"; otherwise it SHALL display "Add to Favorites".
**Validates: Requirements 8.1, 8.3**

**Property 10: Spotify response transformation**
*For any* valid Spotify track object, the transformation function SHALL produce a SongCard with: id matching track.id, title matching track.name, artist matching the first artist name, and imageUrl from album images.
**Validates: Requirements 9.3**

## Error Handling

### API Errors
- **Spotify Authentication Failure**: Cache token with expiry, retry once on 401, return cached data or empty array with error message
- **Spotify Rate Limiting**: Implement exponential backoff, display user-friendly message
- **Network Errors**: Show toast notification, allow retry, use cached data if available

### Audio Playback Errors
- **Preview URL Invalid/Expired**: Catch audio error event, disable play button, show "Preview unavailable" message
- **Browser Autoplay Blocked**: Detect autoplay failure, require user interaction to play

### 3D Rendering Errors
- **WebGL Not Supported**: Detect WebGL availability, show fallback message with browser upgrade suggestion
- **Texture Load Failure**: Use placeholder image, log error for monitoring

### Data Validation
- **Invalid SongCard Data**: Validate required fields (id, title, artist, imageUrl), filter out invalid entries
- **Empty Search Results**: Display "No songs found" message with suggestion to try different search

## Testing Strategy

### Testing Framework
- **Unit Tests**: Vitest with React Testing Library
- **Property-Based Tests**: fast-check library for TypeScript
- **Minimum Iterations**: 100 runs per property test

### Unit Testing Approach
Unit tests will cover:
- Component rendering with various props
- Event handler behavior (click, hover, keyboard)
- API route response handling
- localStorage operations

### Property-Based Testing Approach
Property tests will verify universal properties using fast-check:
- Each property test MUST be tagged with: `**Feature: infinite-anime-song-universe, Property {number}: {property_text}**`
- Generators will create random SongCard objects with valid and edge-case data
- Tests will run minimum 100 iterations to catch edge cases

### Test File Structure
```
__tests__/
├── components/
│   ├── SongModal.test.tsx
│   └── SongCard.test.tsx
├── utils/
│   ├── spotify.test.ts
│   ├── youtube.test.ts
│   └── favorites.test.ts
└── properties/
    ├── cardLimit.property.test.ts
    ├── modalContent.property.test.ts
    ├── urlGeneration.property.test.ts
    ├── randomSelection.property.test.ts
    ├── favorites.property.test.ts
    └── spotifyTransform.property.test.ts
```

### Key Test Scenarios
1. **Card Limit**: Generate arrays of 0-1000 songs, verify rendered count ≤ 40
2. **Modal Content**: Generate random SongCards, verify all fields appear in render
3. **URL Generation**: Generate random title/artist strings, verify valid HTTPS URLs
4. **Random Selection**: Generate random arrays, verify selection is always a member
5. **Favorites Round-Trip**: Generate random song IDs, verify add/retrieve/remove cycle
6. **Spotify Transform**: Generate mock Spotify responses, verify correct SongCard output

