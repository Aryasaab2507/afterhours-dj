"use client";
import { useEffect, useMemo, useState } from "react";
import { Check, Play, Search, Music2, ListMusic, Clock3 } from "lucide-react";
import { supabase } from "@/lib/supabase";

type LibraryTrack = {
  id: string;
  title: string;
  artist: string | null;
  genre: string | null;
  mood: string | null;
  bpm: number | null;
  duration_seconds: number | null;
  audio_path: string | null;
  artwork_url: string | null;
  segment_start_seconds: number | null;
  segment_end_seconds: number | null;
};

function time(value: number | null) {
  if (value == null || value < 0) return "0:00";
  return Math.floor(value / 60) + ":" + String(Math.floor(value % 60)).padStart(2, "0");
}

export default function Studio() {
  const [tracks, setTracks] = useState<LibraryTrack[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("All");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const client = supabase();
    if (!client) { setMessage("Connect Supabase to load your licensed music catalogue."); setLoading(false); return; }
    client.from("tracks").select("id,title,artist,genre,mood,bpm,duration_seconds,audio_path,artwork_url,segment_start_seconds,segment_end_seconds").eq("is_published", true).not("audio_path", "is", null).order("created_at", { ascending: false }).then(({ data, error }) => {
      if (error) setMessage("Catalogue setup needed: " + error.message);
      else {
        const rows = (data || []) as LibraryTrack[];
        setTracks(rows);
        setSelected(rows.map(track => track.id));
        if (!rows.length) setMessage("No published audio tracks yet. An admin can upload licensed audio in Admin Studio.");
      }
      setLoading(false);
    });
  }, []);

  const genres = useMemo(() => ["All", ...Array.from(new Set(tracks.map(track => track.genre).filter(Boolean) as string[]))], [tracks]);
  const visible = tracks.filter(track => (genre === "All" || track.genre === genre) && (track.title + " " + (track.artist || "")).toLowerCase().includes(query.toLowerCase()));
  const approved = tracks.filter(track => selected.includes(track.id));

  function playSet() {
    const client = supabase();
    if (!client || !approved.length) return;
    const queue = approved.map(track => {
      const { data } = client.storage.from("licensed-audio").getPublicUrl(track.audio_path || "");
      return {
        id: track.id,
        title: track.title,
        artist: track.artist || "Unknown artist",
        audioUrl: data.publicUrl,
        artworkUrl: track.artwork_url,
        segmentStart: track.segment_start_seconds || 0,
        segmentEnd: track.segment_end_seconds,
        duration: track.duration_seconds
      };
    });
    window.dispatchEvent(new CustomEvent("afterhours:play-audio", { detail: { tracks: queue, index: 0 } }));
    setMessage("Your approved set is ready in the persistent player.");
  }

  return <>
    <div className="page-title">
      <span className="eyebrow">AFTERHOURS · AUDIO ENGINE</span>
      <h1>Your DJ set.</h1>
      <p>Choose tracks from your curated audio library. Every track plays only its approved segment.</p>
    </div>
    <div className="studio-toolbar panel">
      <div><span className="eyebrow">YOUR LIBRARY</span><h2>{tracks.length} playable tracks</h2><p>Select the songs you want in tonight's set, then approve and play.</p></div>
      <div className="studio-approved"><strong>{approved.length}</strong><span>APPROVED</span></div>
    </div>
    <div className="audio-library-tools">
      <label className="audio-library-search"><Search size={17}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Find a song or artist..."/></label>
      <select value={genre} onChange={event => setGenre(event.target.value)} aria-label="Filter by genre">{genres.map(item => <option key={item}>{item}</option>)}</select>
    </div>
    {message && <div className="notice" style={{marginBottom:16}}>{message}</div>}
    {loading ? <div className="empty-state">Loading your audio library…</div> : tracks.length === 0 ? <div className="empty-library"><Music2 size={35}/><h3>Your music library is waiting.</h3><p>Upload audio files you have the rights to use from Admin Studio. Add a start and end time to define each DJ segment.</p><a className="btn btn-primary" href="/admin">Open Admin Studio</a></div> : <>
      <div className="audio-track-list">
        {visible.map((track, index) => {
          const checked = selected.includes(track.id);
          const start = track.segment_start_seconds || 0;
          const end = track.segment_end_seconds || track.duration_seconds || 0;
          return <article className={checked ? "audio-track selected" : "audio-track"} key={track.id}>
            <button className={checked ? "audio-track-check checked" : "audio-track-check"} onClick={() => setSelected(current => checked ? current.filter(id => id !== track.id) : [...current, track.id])} aria-label={checked ? "Remove from set" : "Add to set"}>{checked && <Check size={15}/>}</button>
            {track.artwork_url ? <img className="audio-track-cover" src={track.artwork_url} alt=""/> : <div className="audio-track-cover audio-cover-placeholder"><Music2/></div>}
            <div className="audio-track-info"><b>{track.title}</b><small>{track.artist || "Unknown artist"}{track.genre ? " · " + track.genre : ""}</small><span><Clock3 size={12}/> {time(start)} – {end ? time(end) : "Full track"} {track.bpm ? " · " + track.bpm + " BPM" : ""}</span></div>
            <span className="audio-track-index">{String(index + 1).padStart(2, "0")}</span>
          </article>;
        })}
      </div>
      <div className="audio-approve-bar"><div><b>{approved.length} songs selected</b><small>Selected segments · curated for your set</small></div><button className="btn btn-primary" disabled={!approved.length} onClick={playSet}><Play size={15} fill="currentColor"/> Approve & Play</button></div>
    </>}
  </>;
}
