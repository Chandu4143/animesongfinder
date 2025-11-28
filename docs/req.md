Infinite Anime Song Universe (3D Music Gallery App)
A premium, macOS-grade music discovery experience for anime fans.
1. Product Overview

Infinite Anime Song Universe is a next-generation music discovery interface where thousands of anime songs float across an infinite 3D starfield, reacting to the user’s mouse like a dynamic macOS-style UI.

Users can:

Hover and see cards grow + glow

Click to see a 3D modal with full song info

Play preview audio

Click Spotify / YouTube Music links

Press Random Song button to let the algorithm pick something

Explore an infinite 3D space of music

This combines React-three-fiber, Three.js, Shadcn, and Spotify/YouTube APIs to deliver a stunning, futuristic experience.

2. Core Features
2.1 Infinite 3D Anime Song Grid

Endless rows & columns of song cards

Cards float, rotate slightly, and drift like space debris

User can rotate camera (drag), zoom, pan

Smooth starfield background

2.2 Smart Hover Interaction

When mouse approaches a card:

Card grows 15%

Glow intensifies (teal neon)

Shadow increases

Text becomes brighter

Cursor turns pointer

2.3 3D Modal Card Viewer

Opening a card reveals:

High-res song artwork

Title & artist

Preview audio (if available)

Buttons:

Play Preview

Open on Spotify

Open on YouTube Music

Add to Favorites

Download artwork

Modal uses:

3D tilt effect

macOS glass blur

Soft physics shadows

2.4 Random Song Button + Discovery Algorithm

Click “Random” and the system:

Picks a random card

Optionally weights by popularity

Opens the modal immediately

2.5 Spotify / YouTube Music Integration

Server route fetches top anime tracks using Spotify Search

Fallback to YouTube Music search links

Metadata includes:

Track name

Artist

Artwork

Preview URL (30s if available)

External URLs

2.6 macOS-Grade UI Design

UI Inspiration:

macOS Sonoma wallpapers

iTunes Cover Flow

Apple Music minimal white text on black

Glass blur, roundness 14–18px

Controlled colors: soft teal, neon teal accents

3. Target Users
Anime Fans

People who love OP/ED tracks, OSTs, and J-pop.

Music Discoverers

Users who want “random but beautiful” song discovery.

Creatives & Developers

People who appreciate a unique UI/visual experience.

4. Technical Requirements
4.1 Frontend Tech Stack

Next.js- React

TypeScript

Tailwind CSS

shadcn/ui

React-three-fiber & Drei

Three.js

Lucide-react

Folder Structure (Mandatory)
components/
  ui/
    3d-image-gallery.tsx   ← main component
app/
  demo/
    page.tsx               ← demo page
public/
  songs/                   ← fallback images

  Song Card Structure (type)
type SongCard = {
  id: string
  imageUrl: string
  title: string
  artist: string
  spotifyUrl?: string
  youtubeUrl?: string
  previewUrl?: string
}

3D Interaction Requirements

Infinite feel using large galaxy layout

Rotation around camera axis

Cards must always face camera (billboarding)

Smooth hover scale transition

Smooth modal tilt effects


Modal Requirements

3D layered card

Preview audio

Favorite state saved in localStorage

macOS close button in top-left

Actions row at bottom



Spotify API (Server-side)
OAuth Flow:

Use Client Credentials

Don’t expose secrets in frontend

Server-side endpoint:
/api/spotify-search?q=anime+song

Response:
{
  tracks: SongCard[]
}

YouTube Music Fallback

If a song has no Spotify preview:

https://music.youtube.com/search?q={title+artist}


UI/UX Requirements
7.1 Visual Style

Black background → #000000

Neon teal → #31b8c6

White text → #ffffff

Glass blur:

backdrop-blur-lg bg-white/5


Rounded corners → 1rem to 1.25rem

Shadows → layered depth like macOS Big Sur

7.2 Motion / Animation Style

200–300ms ease-out transitions

Card tilt on hover (modal only)

Starfield slow drift

Cards gently floating

7.3 Interaction Rules

Hover = enlarge card

Click = open modal

Drag = rotate camera

Scroll = zoom

ESC = close modal

8. Performance Requirements

Maximum 40 cards rendered simultaneously in DOM

Use R3F canvas; keep DPR adaptive

Debounce mouse events

Lazy-load preview audio

Use low/medium-res images

9. Security Requirements

Spotify secret keys must never appear in frontend

Use only server-side endpoints for Spotify

HTTPS enforced for all external links


Success Criteria

The product is successful when:

The UI looks premium and Apple-quality

The 3D space feels infinite

Song discovery is fun

Random button feels magical

Modal interaction feels like holding a real 3D card

Users spend long time exploring songs
