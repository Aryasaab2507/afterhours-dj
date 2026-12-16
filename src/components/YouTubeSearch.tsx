"use client";

import { FormEvent, useState } from "react";
import { Search, Play, Youtube, ExternalLink, Clock3 } from "lucide-react";

type Video = { videoId: string; title: string; channel: string; thumbnail: string; publishedAt?: string };

export default function YouTubeSearch() {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<Video[]>([]);
  const [selected, setSelected] = useState<Video | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = query.trim();
    if (!term) return;
    setLoading(true); setError(""); setSelected(null);
    try {
      const response = await fetch("/api/youtube/search?q=" + encodeURIComponent(term));
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "YouTube search failed.");
      setItems(data.items || []);
      if (!data.items?.length) setError("No videos found. Try another song or artist.");
    } catch (err) {
      setItems([]);
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally { setLoading(false); }
  }

  return <div className="classy-youtube-area">
    <form onSubmit={search} className="classy-search-form">
      <Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search songs, artists, mixes..." aria-label="Search YouTube"/>
      <button disabled={loading || !query.trim()}>{loading ? "Searching..." : "Search YouTube"} <ArrowIcon/></button>
    </form>
    {error && <p className="classy-error" role="status">{error}</p>}
    {selected && <div className="classy-video-feature">
      <div className="classy-video-frame"><iframe src={`https://www.youtube-nocookie.com/embed/${selected.videoId}?autoplay=1&rel=0`} title={selected.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen/></div>
      <div className="classy-video-details"><span className="classy-kicker">NOW PLAYING ON YOUTUBE</span><h3>{selected.title}</h3><p>{selected.channel}</p><a href={`https://www.youtube.com/watch?v=${selected.videoId}`} target="_blank" rel="noreferrer">Watch on YouTube <ExternalLink size={13}/></a></div>
    </div>}
    {items.length>0 && <div className="classy-video-grid">{items.map((video,i)=><button type="button" className={"classy-video-card "+(selected?.videoId===video.videoId?"is-selected":"")} key={video.videoId} onClick={()=>setSelected(video)}>
      <span className="classy-thumb"><img src={video.thumbnail} alt=""/><i><Play size={17} fill="currentColor"/></i><small>{String(i+1).padStart(2,"0")}</small></span>
      <span className="classy-video-copy"><b>{video.title}</b><small>{video.channel}</small><em><Youtube size={12}/> YouTube video</em></span>
    </button>)}</div>}
  </div>;
}
function ArrowIcon(){return <span aria-hidden="true">↗</span>}
