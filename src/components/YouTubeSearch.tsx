"use client";

import { FormEvent, useState } from "react";
import { Search, Play, Youtube, ExternalLink } from "lucide-react";

type Video = {
  videoId: string;
  title: string;
  channel: string;
  thumbnail: string;
  publishedAt?: string;
};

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
    setLoading(true);
    setError("");
    setSelected(null);
    try {
      const response = await fetch("/api/youtube/search?q=" + encodeURIComponent(term));
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "YouTube search failed.");
      setItems(data.items || []);
      if (!data.items?.length) setError("No videos found. Try another song or artist.");
    } catch (err) {
      setItems([]);
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="youtube-search-wrap">
      <form onSubmit={search} className="youtube-search audio-library-search-form">
        <Youtube size={19} />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search songs, artists, mixes on YouTube..." aria-label="Search YouTube" />
        <button className="btn btn-primary" disabled={loading || !query.trim()}>
          {loading ? "Searching…" : "Search YouTube"}
        </button>
      </form>

      {error && <div className="notice" role="status" style={{ marginTop: 16 }}>{error}</div>}

      {selected && (
        <div className="youtube-player-panel" style={{ marginTop: 24 }}>
          <div className="youtube-player-frame">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${selected.videoId}?autoplay=1&rel=0`}
              title={selected.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
          <div className="youtube-playing-meta">
            <div><b>{selected.title}</b><small>{selected.channel}</small></div>
            <a href={`https://www.youtube.com/watch?v=${selected.videoId}`} target="_blank" rel="noreferrer" aria-label="Open on YouTube"><ExternalLink size={17}/></a>
          </div>
        </div>
      )}

      {items.length > 0 && (
        <div className="audio-search-results" style={{ marginTop: 20 }}>
          {items.map((video) => (
            <button type="button" className="audio-search-card youtube-result-card" key={video.videoId} onClick={() => setSelected(video)} style={{ textAlign: "left", width: "100%", cursor: "pointer" }}>
              <img src={video.thumbnail} alt="" />
              <span className="audio-search-info">
                <b>{video.title}</b>
                <small>{video.channel}</small>
                <span><Youtube size={13}/> YouTube video</span>
              </span>
              <span className="audio-search-play" aria-hidden="true"><Play size={17} fill="currentColor"/></span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
