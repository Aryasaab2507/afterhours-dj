import Link from "next/link";
import { ArrowRight, ArrowUpRight, Play, Headphones, Disc3, Music2, Sparkles } from "lucide-react";
import { playlists } from "@/lib/catalog";
import YouTubeSearch from "@/components/YouTubeSearch";

const moods = [
  { name: "Bollywood", note: "The songs everyone knows", count: "01", tone: "mood-warm" },
  { name: "Punjabi", note: "Big beats, bigger energy", count: "02", tone: "mood-plum" },
  { name: "House & EDM", note: "For the late-night floor", count: "03", tone: "mood-blue" },
  { name: "Slow evenings", note: "Let the night breathe", count: "04", tone: "mood-olive" },
];
const features = [
  { title: "The Afterhours Edit", genre: "HINDI · POP · PARTY", desc: "A considered mix for nights that run long.", tone: "edit-one", number: "01" },
  { title: "Punjab, After Dark", genre: "PUNJABI · HIP-HOP", desc: "Heavy bass, familiar hooks, no dull moments.", tone: "edit-two", number: "02" },
  { title: "Golden Hour", genre: "CHILL · HOUSE · GLOBAL", desc: "The soundtrack to taking the long way home.", tone: "edit-three", number: "03" },
];

export default function Home() {
  return <div className="classy-home">
    <section className="classy-hero">
      <div className="classy-hero-copy">
        <span className="classy-eyebrow"><i/> THE ART OF A GOOD NIGHT</span>
        <h1>Good music.<br/><em>Better</em> memories.</h1>
        <p>For the first song, the last dance, and everything in between. Find your sound and let the night unfold.</p>
        <div className="classy-actions">
          <Link href="/explore" className="classy-button">Explore music <ArrowUpRight size={16}/></Link>
          <Link href="/room" className="classy-text-link"><Sparkles size={15}/> Create your room</Link>
        </div>
        <div className="classy-hero-foot"><span>CURATED FOR THE MOMENT</span><span>EST. AFTER DARK&nbsp; · &nbsp;2026</span></div>
      </div>
      <div className="classy-hero-art" aria-hidden="true">
        <div className="classy-photo-glow"/>
        <div className="classy-vinyl"><div className="classy-vinyl-label">AH<small>AFTERHOURS</small></div></div>
        <span className="classy-art-caption">SIDE A — THE NIGHT IS YOURS</span>
      </div>
    </section>

    <section className="classy-section">
      <div className="classy-section-heading"><div><span className="classy-kicker">FIND YOUR FREQUENCY</span><h2>What are we in the mood for?</h2></div><Link href="/explore">Explore all <ArrowUpRight size={14}/></Link></div>
      <div className="classy-moods">{moods.map(m => <Link href="/explore" className={"classy-mood "+m.tone} key={m.name}><span>{m.count}</span><div><b>{m.name}</b><small>{m.note}</small></div><ArrowUpRight size={16}/></Link>)}</div>
    </section>

    <section className="classy-section">
      <div className="classy-section-heading"><div><span className="classy-kicker">THE EDIT — NO. 01</span><h2>Made for after hours.</h2><p>Thoughtful selections for wherever the evening takes you.</p></div><Link href="/sets">All collections <ArrowUpRight size={14}/></Link></div>
      <div className="classy-edits">{features.map((f,i)=><Link href="/sets" className="classy-edit-card" key={f.title}><div className={"classy-edit-art "+f.tone}><span>AFTERHOURS SELECTS</span><b>{f.number}</b><div className="classy-edit-disc">♫</div><i><Play size={17} fill="currentColor"/></i></div><div className="classy-edit-meta"><small>{f.genre}</small><h3>{f.title}</h3><p>{f.desc}</p></div></Link>)}</div>
    </section>

    <section className="classy-section classy-library">
      <div className="classy-section-heading"><div><span className="classy-kicker">FROM THE WORLD WIDE JUKEBOX</span><h2>Find the song.</h2><p>Search YouTube and play your discovery right here.</p></div><span className="classy-youtube">YOUTUBE</span></div>
      <YouTubeSearch/>
    </section>

    <section className="classy-closing"><div><span className="classy-kicker">MAKE IT A NIGHT TO REMEMBER</span><h2>Every great night<br/>deserves a soundtrack.</h2></div><Link href="/builder" className="classy-button">Build your set <ArrowRight size={16}/></Link></section>
    <footer className="classy-footer"><Link href="/" className="classy-wordmark">AFTERHOURS<span>®</span></Link><small>YOUR PARTY. YOUR SOUND. ONE CONTINUOUS SET.</small><div><Link href="/studio">DJ Studio</Link><Link href="/profile">Account</Link></div></footer>
  </div>;
}