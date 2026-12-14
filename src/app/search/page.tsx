import AudioLibrarySearch from "@/components/YouTubeSearch";
export default function Search() {
  return <>
    <div className="page-title"><span className="eyebrow">THE AFTERHOURS LIBRARY</span><h1>Find your track.</h1><p>Search the curated, licensed audio catalogue and play its saved DJ segment.</p></div>
    <AudioLibrarySearch/>
  </>;
}