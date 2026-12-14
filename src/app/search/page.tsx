import YouTubeSearch from "@/components/YouTubeSearch";

export default function Search() {
  return (
    <>
      <div className="page-title">
        <span className="eyebrow">YOUTUBE SEARCH</span>
        <h1>Find your sound.</h1>
        <p>Search YouTube for songs, artists, DJ sets and mixes. Play videos right here in AFTERHOURS.</p>
      </div>
      <YouTubeSearch />
    </>
  );
}
