"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { addHistory } from "@/lib/local-library";
import { Home, Compass, Radio, ListMusic, Heart, History, Headphones, PlusCircle, Search, Menu, UserCircle, Play, Pause, SkipBack, SkipForward, Volume2, X, Music2, Disc3 } from "lucide-react";

const nav = [
  { href:"/",label:"Discover",icon:Home },{href:"/explore",label:"Explore",icon:Compass},{href:"/room",label:"Room setter",icon:Radio},{href:"/sets",label:"Collections",icon:ListMusic},{href:"/favorites",label:"Favorites",icon:Heart},{href:"/history",label:"Listening history",icon:History},{href:"/studio",label:"DJ Studio",icon:Headphones},{href:"/builder",label:"Set builder",icon:PlusCircle}
];
type AudioTrack={id:string;title:string;artist:string;audioUrl:string;artworkUrl?:string|null;segmentStart?:number|null;segmentEnd?:number|null;duration?:number|null};
type PlayRequest={tracks:AudioTrack[];index?:number};
function clock(seconds:number){if(!Number.isFinite(seconds)||seconds<0)return "0:00";const value=Math.floor(seconds);return Math.floor(value/60)+":"+String(value%60).padStart(2,"0");}

export default function PlatformShell({children}:{children:React.ReactNode}){
 const path=usePathname();const audioRef=useRef<HTMLAudioElement>(null);
 const [mobile,setMobile]=useState(false);const [user,setUser]=useState<string|null>(null);const [query,setQuery]=useState("");
 const [queue,setQueue]=useState<AudioTrack[]>([]);const [index,setIndex]=useState(0);const [playing,setPlaying]=useState(false);const [currentTime,setCurrentTime]=useState(0);const [duration,setDuration]=useState(0);const [volume,setVolume]=useState(.8);
 const now=queue[index]||null;
 useEffect(()=>{const s=supabase();if(!s)return;s.auth.getUser().then(({data})=>setUser(data.user?.email??null));const {data}=s.auth.onAuthStateChange((_event,session)=>setUser(session?.user?.email??null));return()=>data.subscription.unsubscribe();},[]);
 useEffect(()=>{const listener=(event:Event)=>{const detail=(event as CustomEvent<PlayRequest>).detail;if(!detail?.tracks?.length)return;const nextIndex=Math.max(0,Math.min(detail.index||0,detail.tracks.length-1));setQueue(detail.tracks);setIndex(nextIndex);setCurrentTime(0);setDuration(0);setPlaying(true);const first=detail.tracks[nextIndex];addHistory({videoId:first.id,title:first.title,artist:first.artist,thumbnail:first.artworkUrl||"",addedAt:new Date().toISOString()});};window.addEventListener("afterhours:play-audio",listener);return()=>window.removeEventListener("afterhours:play-audio",listener);},[]);
 useEffect(()=>{const audio=audioRef.current;if(!audio||!now)return;audio.src=now.audioUrl;audio.volume=volume;audio.load();const onReady=()=>{const start=Math.max(0,now.segmentStart||0);audio.currentTime=start;setCurrentTime(start);setDuration(audio.duration||now.duration||0);if(playing)audio.play().catch(()=>setPlaying(false));};audio.addEventListener("loadedmetadata",onReady,{once:true});return()=>audio.removeEventListener("loadedmetadata",onReady);},[now?.id,now?.audioUrl]);
 useEffect(()=>{const audio=audioRef.current;if(!audio)return;audio.volume=volume;if(!now)return;if(playing)audio.play().catch(()=>setPlaying(false));else audio.pause();},[playing,volume,now?.id]);
 function nextTrack(){if(index+1<queue.length){const next=index+1;setIndex(next);setCurrentTime(0);setDuration(0);setPlaying(true);const t=queue[next];addHistory({videoId:t.id,title:t.title,artist:t.artist,thumbnail:t.artworkUrl||"",addedAt:new Date().toISOString()});}else{setPlaying(false);setQueue([]);setIndex(0);setCurrentTime(0);}}
 function previousTrack(){const audio=audioRef.current;if(audio&&audio.currentTime>(now?.segmentStart||0)+3){audio.currentTime=now?.segmentStart||0;return;}if(index>0){setIndex(index-1);setPlaying(true);}}
 function onTimeUpdate(){const audio=audioRef.current;if(!audio||!now)return;const time=audio.currentTime;setCurrentTime(time);const end=now.segmentEnd&&now.segmentEnd>(now.segmentStart||0)?now.segmentEnd:audio.duration;if(end&&time>=end-.12)nextTrack();}
 function seek(value:number){const audio=audioRef.current;if(!audio||!now)return;const start=now.segmentStart||0;const end=now.segmentEnd&&now.segmentEnd>start?now.segmentEnd:duration;audio.currentTime=Math.max(start,Math.min(value,end||duration));setCurrentTime(audio.currentTime);}
 const start=now?.segmentStart||0;const end=now?.segmentEnd&&now.segmentEnd>start?now.segmentEnd:duration;
 return <div className="app-shell classy-shell">
  <div className={mobile?"sidebar-backdrop visible":"sidebar-backdrop"} onClick={()=>setMobile(false)}/>
  <aside className={mobile?"sidebar classy-sidebar open":"sidebar classy-sidebar"}>
   <Link href="/" className="classy-brand" onClick={()=>setMobile(false)}><span className="classy-brand-mark">A</span><span>AFTERHOURS<small>THE SOUND OF THE NIGHT</small></span></Link>
   <div className="classy-nav-label">YOUR SPACE</div>
   <nav>{nav.map(item=>{const Icon=item.icon;return <Link key={item.href} href={item.href} onClick={()=>setMobile(false)} className={path===item.href?"classy-nav-link active":"classy-nav-link"}><Icon size={16}/>{item.label}</Link>;})}</nav>
   <div className="classy-sidebar-bottom"><div className="classy-sidebar-note"><span>THE NIGHT IS YOURS</span><Disc3 size={21}/><p>One good song can change everything.</p><Link href="/room">Set the mood <span>↗</span></Link></div><small>AFTERHOURS © 2026</small></div>
  </aside>
  <main className="main-area classy-main">
   <header className="topbar classy-topbar">
    <button className="classy-menu mobile-only" onClick={()=>setMobile(!mobile)} aria-label="Toggle menu">{mobile?<X/>:<Menu/>}</button>
    <div className="classy-breadcrumb">AFTERHOURS <span>/</span> {(path.split("/")[1]||"DISCOVER").replaceAll("-"," ").toUpperCase()}</div>
    <form className="classy-global-search" action="/search"><Search size={16}/><input name="q" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search songs, artists, mixes..."/><kbd>⌘ K</kbd></form>
    <Link href={user?"/profile":"/login"} className="classy-profile"><UserCircle size={17}/><span>{user?user.split("@")[0]:"Sign in"}</span></Link>
   </header>
   <div className="page-content classy-content">{children}</div>
  </main>
  <div className={now?"player-bar audio-player-bar classy-player active":"player-bar audio-player-bar classy-player"}>
   <audio ref={audioRef} onTimeUpdate={onTimeUpdate} onLoadedMetadata={()=>setDuration(audioRef.current?.duration||now?.duration||0)} onEnded={nextTrack} preload="metadata"/>
   <div className="classy-player-track">{now?.artworkUrl?<img src={now.artworkUrl} alt=""/>:<div className="classy-player-cover"><Music2 size={18}/></div>}<div><b>{now?.title||"Your night, your soundtrack"}</b><small>{now?.artist||"Choose a track to begin"}</small></div></div>
   <div className="classy-player-controls"><div className="classy-player-buttons"><button aria-label="Previous track" onClick={previousTrack}><SkipBack size={16}/></button><button className="classy-play-button" aria-label={playing?"Pause":"Play"} onClick={()=>now&&setPlaying(!playing)}>{playing?<Pause size={17}/>:<Play size={17} fill="currentColor"/>}</button><button aria-label="Next track" onClick={nextTrack}><SkipForward size={16}/></button></div><div className="classy-progress"><span>{clock(Math.max(0,currentTime-start))}</span><input aria-label="Track progress" type="range" min={start} max={end||duration||100} value={Math.min(currentTime,end||duration||100)} onChange={e=>seek(Number(e.target.value))}/><span>{clock(Math.max(0,(end||duration)-start))}</span></div></div>
   <div className="classy-player-volume"><Volume2 size={16}/><input aria-label="Volume" type="range" min="0" max="1" step=".01" value={volume} onChange={e=>setVolume(Number(e.target.value))}/><button aria-label="Close player" onClick={()=>{audioRef.current?.pause();setPlaying(false);setQueue([]);}}><X size={16}/></button></div>
  </div>
 </div>;
}