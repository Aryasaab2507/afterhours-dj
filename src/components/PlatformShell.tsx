"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { addHistory } from "@/lib/local-library";
import { Home, Compass, Radio, ListMusic, Heart, History, Headphones, PlusCircle, Search, Menu, UserCircle, Play, Pause, SkipBack, SkipForward, Volume2, X, Music2 } from "lucide-react";

const nav = [
  { href: "/", label: "Discover", icon: Home },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/room", label: "Room Setter", icon: Radio },
  { href: "/sets", label: "Collections", icon: ListMusic },
  { href: "/favorites", label: "Favorites", icon: Heart },
  { href: "/history", label: "History", icon: History },
  { href: "/studio", label: "DJ Studio", icon: Headphones },
  { href: "/builder", label: "Set Builder", icon: PlusCircle }
];

type AudioTrack = {
  id: string;
  title: string;
  artist: string;
  audioUrl: string;
  artworkUrl?: string | null;
  segmentStart?: number | null;
  segmentEnd?: number | null;
  duration?: number | null;
};

type PlayRequest = { tracks: AudioTrack[]; index?: number };

function clock(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const value = Math.floor(seconds);
  return Math.floor(value / 60) + ":" + String(value % 60).padStart(2, "0");
}

export default function PlatformShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [mobile, setMobile] = useState(false);
  const [user, setUser] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [queue, setQueue] = useState<AudioTrack[]>([]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const now = queue[index] || null;

  useEffect(() => {
    const s = supabase();
    if (!s) return;
    s.auth.getUser().then(({ data }) => setUser(data.user?.email ?? null));
    const { data } = s.auth.onAuthStateChange((_event, session) => setUser(session?.user?.email ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const listener = (event: Event) => {
      const detail = (event as CustomEvent<PlayRequest>).detail;
      if (!detail?.tracks?.length) return;
      const nextIndex = Math.max(0, Math.min(detail.index || 0, detail.tracks.length - 1));
      setQueue(detail.tracks);
      setIndex(nextIndex);
      setCurrentTime(0);
      setDuration(0);
      setPlaying(true);
      const first = detail.tracks[nextIndex];
      addHistory({ videoId: first.id, title: first.title, artist: first.artist, thumbnail: first.artworkUrl || "", addedAt: new Date().toISOString() });
    };
    window.addEventListener("afterhours:play-audio", listener);
    return () => window.removeEventListener("afterhours:play-audio", listener);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !now) return;
    audio.src = now.audioUrl;
    audio.volume = volume;
    audio.load();
    const onReady = () => {
      const start = Math.max(0, now.segmentStart || 0);
      audio.currentTime = start;
      setCurrentTime(start);
      setDuration(audio.duration || now.duration || 0);
      if (playing) audio.play().catch(() => setPlaying(false));
    };
    audio.addEventListener("loadedmetadata", onReady, { once: true });
    return () => audio.removeEventListener("loadedmetadata", onReady);
  }, [now?.id, now?.audioUrl]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    if (!now) return;
    if (playing) audio.play().catch(() => setPlaying(false));
    else audio.pause();
  }, [playing, volume, now?.id]);

  function nextTrack() {
    if (index + 1 < queue.length) {
      const next = index + 1;
      setIndex(next);
      setCurrentTime(0);
      setDuration(0);
      setPlaying(true);
      const t = queue[next];
      addHistory({ videoId: t.id, title: t.title, artist: t.artist, thumbnail: t.artworkUrl || "", addedAt: new Date().toISOString() });
    } else {
      setPlaying(false);
      setQueue([]);
      setIndex(0);
      setCurrentTime(0);
    }
  }

  function previousTrack() {
    const audio = audioRef.current;
    if (audio && audio.currentTime > (now?.segmentStart || 0) + 3) {
      audio.currentTime = now?.segmentStart || 0;
      return;
    }
    if (index > 0) {
      setIndex(index - 1);
      setPlaying(true);
    }
  }

  function onTimeUpdate() {
    const audio = audioRef.current;
    if (!audio || !now) return;
    const time = audio.currentTime;
    setCurrentTime(time);
    const end = now.segmentEnd && now.segmentEnd > (now.segmentStart || 0) ? now.segmentEnd : audio.duration;
    if (end && time >= end - 0.12) nextTrack();
  }

  function seek(value: number) {
    const audio = audioRef.current;
    if (!audio || !now) return;
    const start = now.segmentStart || 0;
    const end = now.segmentEnd && now.segmentEnd > start ? now.segmentEnd : duration;
    audio.currentTime = Math.max(start, Math.min(value, end || duration));
    setCurrentTime(audio.currentTime);
  }

  const segmentStart = now?.segmentStart || 0;
  const segmentEnd = now?.segmentEnd && now.segmentEnd > segmentStart ? now.segmentEnd : duration;
  const progress = segmentEnd > segmentStart ? Math.max(0, Math.min(100, ((currentTime - segmentStart) / (segmentEnd - segmentStart)) * 100)) : 0;

  return <div className="app-shell">
    <div className={mobile ? "sidebar-backdrop visible" : "sidebar-backdrop"} onClick={() => setMobile(false)} />
    <aside className={mobile ? "sidebar open" : "sidebar"}>
      <Link href="/" className="brand" onClick={() => setMobile(false)}><span className="brand-mark">A.</span> AFTERHOURS</Link>
      <div className="nav-caption">YOUR SPACE</div>
      <nav>{nav.map(item => { const Icon = item.icon; return <Link key={item.href} href={item.href} onClick={() => setMobile(false)} className={path === item.href ? "nav-link active" : "nav-link"}><Icon size={17}/>{item.label}</Link>; })}</nav>
      <div className="side-promo"><span className="eyebrow">THE AUX IS YOURS</span><p>Tell us the room. We'll find the right sound.</p><Link href="/room" onClick={() => setMobile(false)} className="btn btn-light">Build a room set ↗</Link></div>
      <div className="sidebar-foot">AFTERHOURS © 2026 <span>MADE FOR THE MOMENT</span></div>
    </aside>
    <main className="main-area">
      <header className="topbar">
        <button className="icon-btn mobile-only" onClick={() => setMobile(!mobile)} aria-label="Open menu">{mobile ? <X/> : <Menu/>}</button>
        <div className="crumb">AFTERHOURS <span>/</span> {(path.split("/")[1] || "DISCOVER").replaceAll("-", " ").toUpperCase()}</div>
        <form className="search-box" action="/search"><Search size={16}/><input name="q" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search tracks, artists, moods..."/></form>
        <Link href={user ? "/profile" : "/login"} className="user-chip"><UserCircle size={19}/><span>{user ? user.split("@")[0] : "Sign in"}</span></Link>
      </header>
      <div className="page-content">{children}</div>
    </main>

    <div className={now ? "player-bar audio-player-bar is-audio-playing" : "player-bar audio-player-bar"}>
      <audio ref={audioRef} onTimeUpdate={onTimeUpdate} onLoadedMetadata={() => setDuration(audioRef.current?.duration || now?.duration || 0)} onEnded={nextTrack} preload="metadata"/>
      {now ? <>
        <div className="player-track audio-player-track">
          {now.artworkUrl ? <img className="audio-player-art" src={now.artworkUrl} alt=""/> : <div className="player-art"><Music2/></div>}
          <div className="audio-player-meta"><b>{now.title}</b><small>{now.artist} · {index + 1} of {queue.length}</small></div>
        </div>
        <div className="audio-player-center">
          <div className="audio-player-controls">
            <button aria-label="Previous track" onClick={previousTrack}><SkipBack size={17}/></button>
            <button className="audio-main-play" aria-label={playing ? "Pause" : "Play"} onClick={() => setPlaying(!playing)}>{playing ? <Pause size={18}/> : <Play size={18} fill="currentColor"/>}</button>
            <button aria-label="Next track" onClick={nextTrack}><SkipForward size={17}/></button>
          </div>
          <div className="audio-progress-row">
            <span>{clock(Math.max(0, currentTime - segmentStart))}</span>
            <input aria-label="Seek within selected song segment" type="range" min={segmentStart} max={segmentEnd || duration || 100} value={Math.min(currentTime, segmentEnd || duration || 100)} onChange={event => seek(Number(event.target.value))}/>
            <span>{clock(Math.max(0, (segmentEnd || duration) - segmentStart))}</span>
          </div>
        </div>
        <div className="audio-player-extra"><Volume2 size={16}/><input aria-label="Volume" type="range" min="0" max="1" step="0.01" value={volume} onChange={event => setVolume(Number(event.target.value))}/><button aria-label="Close player" onClick={() => { audioRef.current?.pause(); setPlaying(false); setQueue([]); }}><X size={17}/></button></div>
      </> : <>
        <div className="player-track"><div className="player-art"><Music2/></div><div><b>Your next set starts here</b><small>Choose licensed tracks to start a set</small></div></div>
        <div className="player-empty"><span/> AUDIO PLAYER READY · NO TRACK SELECTED</div>
        <div className="player-volume"><Volume2 size={16}/><span>AFTERHOURS</span></div>
      </>}
    </div>
  </div>;
}
