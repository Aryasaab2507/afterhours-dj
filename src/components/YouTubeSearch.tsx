"use client";
import { useMemo, useState } from "react";
import { Search, Play, Music2, Clock3 } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Track = { id:string; title:string; artist:string|null; genre:string|null; mood:string|null; audio_path:string; artwork_url:string|null; segment_start_seconds:number|null; segment_end_seconds:number|null; duration_seconds:number|null };

function formatTime(seconds:number|null) {
  if (seconds == null || seconds < 0) return "0:00";
  return Math.floor(seconds/60)+":"+String(Math.floor(seconds%60)).padStart(2,"0");
}

export default function YouTubeSearch() {
  const [query,setQuery] = useState("");
  const [items,setItems] = useState<Track[]>([]);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");
  const [searched,setSearched] = useState(false);

  async function search(event:React.FormEvent) {
    event.preventDefault();
    const client = supabase();
    if (!client) { setError("Connect Supabase to search your AFTERHOURS audio library."); return; }
    setLoading(true); setError(""); setSearched(true);
    const {data,error:dbError} = await client.from("tracks").select("id,title,artist,genre,mood,audio_path,artwork_url,segment_start_seconds,segment_end_seconds,duration_seconds").eq("is_published",true).not("audio_path","is",null).order("title").limit(250);
    if (dbError) { setError(dbError.message); setItems([]); }
    else {
      const term = query.trim().toLowerCase();
      const rows = (data || []) as Track[];
      setItems(rows.filter(track => !term || (track.title+" "+(track.artist||"")+" "+(track.genre||"")+" "+(track.mood||"")).toLowerCase().includes(term)));
      if (!rows.length) setError("Your audio library is empty. Add licensed tracks in Admin Studio.");
    }
    setLoading(false);
  }

  function play(track:Track) {
    const client = supabase();
    if (!client) return;
    const {data} = client.storage.from("licensed-audio").getPublicUrl(track.audio_path);
    window.dispatchEvent(new CustomEvent("afterhours:play-audio",{detail:{tracks:[{
      id:track.id,title:track.title,artist:track.artist||"Unknown artist",audioUrl:data.publicUrl,artworkUrl:track.artwork_url,
      segmentStart:track.segment_start_seconds||0,segmentEnd:track.segment_end_seconds,duration:track.duration_seconds
    }],index:0}}));
  }

  const shown = useMemo(()=>items,[items]);
  return <>
    <form onSubmit={search} className="youtube-search audio-library-search-form">
      <Search size={18}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search your curated tracks, artists or moods..."/>
      <button className="btn btn-primary" disabled={loading}>{loading?"Searching…":"Search library"}</button>
    </form>
    {error&&<div className="notice" style={{marginTop:16}}>{error}</div>}
    {searched&&shown.length>0&&<div className="audio-search-results">{shown.map(track=>{
      const start=track.segment_start_seconds||0;
      const end=track.segment_end_seconds||track.duration_seconds;
      return <article className="audio-search-card" key={track.id}>
        {track.artwork_url?<img src={track.artwork_url} alt=""/>:<div className="audio-search-placeholder"><Music2/></div>}
        <div className="audio-search-info"><b>{track.title}</b><small>{track.artist||"Unknown artist"} · {track.genre||track.mood||"AFTERHOURS"}</small><span><Clock3 size={12}/> {formatTime(start)} – {end?formatTime(end):"Full track"}</span></div>
        <button className="audio-search-play" onClick={()=>play(track)} aria-label={"Play "+track.title}><Play size={17} fill="currentColor"/></button>
      </article>;
    })}</div>}
  </>;
}
