# Supabase manual setup

The GitHub branching/preview database integration is optional and requires a paid Supabase plan. AFTERHOURS can use a single Supabase project and the `main` GitHub branch.

## Apply the database schema

1. Open the AFTERHOURS project in Supabase.
2. Go to **SQL Editor** → **New query**.
3. Open `supabase/schema.sql` in this repository and copy the complete SQL.
4. Paste it into SQL Editor and click **Run**.
5. Check the Table Editor for profiles, playlists, tracks, playlist_tracks, favorites, saved_sets, saved_set_tracks, and listening_history.

## Create the first admin

1. Sign up through the app once authentication is integrated.
2. In Supabase SQL Editor, run the commented admin assignment statement at the bottom of `schema.sql`, replacing `YOUR_EMAIL` with your signup email.
3. Do not expose a service-role/secret key in frontend code or commit it to GitHub.

## Vercel environment variables

Set these in Vercel → Project → Settings → Environment Variables (Production, Preview, Development):

- `NEXT_PUBLIC_SUPABASE_URL` — your Supabase Project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — your Supabase publishable/anon key

Never set a service-role key as a `NEXT_PUBLIC_*` variable.

## Current app status

The deployed app is a single-file HTML prototype. This schema prepares the database, but the app still needs Supabase client/auth integration and needs its localStorage favorites/sets/history replaced with authenticated database operations. The demo catalogue is not licensed audio; only upload audio you have rights to distribute.
