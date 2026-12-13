# AFTERHOURS — Your party. Your sound.

Multi-page DJ music discovery and party-set web app built with Next.js App Router, TypeScript, Supabase and Vercel.

## Pages
Discover /, Explore /explore, Room Setter /room, Collections /sets and /sets/[id], Search /search, Favorites /favorites, History /history, DJ Studio /studio, Set Builder /builder, Login /login, Profile /profile, Admin /admin.

## Run locally
Install Node.js, run npm install, copy .env.example to .env.local, fill the Supabase URL and publishable key, then run npm run dev.

## Supabase
Run supabase/schema.sql in Supabase SQL Editor. Assign the first admin using the privileged SQL statement at the end of that file. Never expose a service-role key in browser code or commit secrets.

## Product status
Room matching currently uses curated demo rules. The sample catalogue is metadata only and does not contain licensed playable audio. The global player is currently a UI shell; real audio playback, crossfading, BPM detection, beat-grid matching and EQ require authorized audio sources and a dedicated audio engine. Favorites/history database reads and login/signup are wired, but write flows and custom-set persistence still need completion. Admin draft publishing is a starter workflow, not a complete content-management system.

## Deployment
Vercel build command: npm run build. Framework: Next.js. Production branch: main.
