# AFTERHOURS

**Your party. Your sound. One continuous set.**

AFTERHOURS is a dark, DJ-console-inspired music discovery and party-set prototype.

## Current implementation

- Single-page static web app in `index.html`
- Discover and Explore collections
- Mood and genre filtering
- Search across demo tracks and collections
- Favorites, saved sets, and listening history stored in browser localStorage
- DJ Studio interface with queue, transport controls, and demo crossfader UI
- Responsive desktop and mobile layouts

## Important prototype limitations

- The catalogue is illustrative demo metadata, not a licensed music catalogue.
- The player is a demo timer/interface; it does not stream the listed commercial tracks.
- BPM sync, EQ and beat-matched crossfading are not implemented as real audio processing.
- Supabase authentication, database persistence, and Storage are not connected yet.
- Do not upload or distribute copyrighted audio without the necessary rights.

## Run locally

Open `index.html` in a browser, or serve this folder with any static web server.

## Supabase integration (next step)

The current frontend does not call Supabase. To connect it safely:

1. Create database tables and Row Level Security policies for profiles, playlists/sets, favorites, and track metadata.
2. Add the Supabase client using the project URL and publishable/anon key as public frontend environment variables.
3. Keep the service-role/secret key server-side only.
4. Replace localStorage persistence with authenticated Supabase queries.
5. Store only audio that you own or are licensed to distribute in Supabase Storage.

## Deployment

This is a static HTML app and can be hosted by Vercel with the repository root as the project root.