import YouTubeSearch from "@/components/YouTubeSearch";
export default function Search() {
  return <div className="classy-search-page">
    <div className="classy-page-intro"><span className="classy-kicker">THE WORLD WIDE JUKEBOX</span><h1>Find the <em>feeling.</em></h1><p>Search songs, artists and mixes. Your next favourite track is a moment away.</p></div>
    <YouTubeSearch/>
  </div>;
}