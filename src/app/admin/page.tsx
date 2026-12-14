"use client";
import { useEffect, useState } from "react";
import { Upload, Music2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function Admin() {
  const [allowed, setAllowed] = useState(false);
  const [msg, setMsg] = useState("Checking administrator access…");
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [genre, setGenre] = useState("Punjabi");
  const [mood, setMood] = useState("Party");
  const [language, setLanguage] = useState("Punjabi");
  const [bpm, setBpm] = useState("");
  const [start, setStart] = useState("0");
  const [end, setEnd] = useState("");
  const [duration, setDuration] = useState("");
  const [artwork, setArtwork] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [publish, setPublish] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const client = supabase();
    if (!client) { setMsg("Supabase is not configured."); return; }
    client.auth.getUser().then(async ({ data }) => {
      if (!data.user) { setMsg("Sign in with an administrator account."); return; }
      const { data: profile } = await client.from("profiles").select("role").eq("id", data.user.id).single();
      if (profile?.role === "admin") { setAllowed(true); setMsg("Administrator access verified."); }
      else setMsg("Admin access required. Assign role in Supabase SQL Editor.");
    });
  }, []);

  async function uploadTrack(event: React.FormEvent) {
    event.preventDefault();
    const client = supabase();
    if (!client || !file || !title.trim()) { setMsg("Add a title and choose an audio file."); return; }
    if (!file.type.startsWith("audio/")) { setMsg("Please choose an audio file."); return; }
    const startSeconds = Math.max(0, Number(start) || 0);
    const endSeconds = end ? Number(end) : null;
    if (endSeconds !== null && endSeconds <= startSeconds) { setMsg("Segment end must be later than segment start."); return; }
    setSaving(true); setMsg("Uploading licensed audio…");
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]+/g, "-");
    const path = "tracks/" + crypto.randomUUID() + "-" + safeName;
    const { error: uploadError } = await client.storage.from("licensed-audio").upload(path, file, { contentType: file.type, upsert: false });
    if (uploadError) { setMsg("Audio upload failed: " + uploadError.message); setSaving(false); return; }
    const { error: insertError } = await client.from("tracks").insert({
      title: title.trim(),
      artist: artist.trim() || null,
      genre,
      mood,
      language,
      bpm: bpm ? Number(bpm) : null,
      duration_seconds: duration ? Number(duration) : null,
      segment_start_seconds: startSeconds,
      segment_end_seconds: endSeconds,
      audio_path: path,
      artwork_url: artwork.trim() || null,
      is_published: publish
    });
    if (insertError) {
      setMsg("Metadata save failed: " + insertError.message + ". The uploaded file remains in Storage; remove it from the bucket if you do not need it.");
    } else {
      setMsg(publish ? "Track uploaded and published. It is now available in DJ Studio." : "Track uploaded as a draft.");
      setTitle(""); setArtist(""); setBpm(""); setStart("0"); setEnd(""); setDuration(""); setArtwork(""); setFile(null);
      const input = document.getElementById("audio-upload") as HTMLInputElement | null;
      if (input) input.value = "";
    }
    setSaving(false);
  }

  return <>
    <div className="page-title"><span className="eyebrow">CATALOGUE MANAGEMENT</span><h1>Admin studio.</h1><p>Upload music you own or are licensed to use, then define the exact DJ segment.</p></div>
    {!allowed ? <div className="notice">{msg}</div> : <div className="admin-audio-layout">
      <form className="panel admin-audio-form" onSubmit={uploadTrack}>
        <div className="section-heading"><div><h2>Add a library track</h2><p>{msg}</p></div><Music2 size={24}/></div>
        <div className="field"><label>SONG TITLE *</label><input required value={title} onChange={event => setTitle(event.target.value)} placeholder="e.g. Tauba Tauba"/></div>
        <div className="field"><label>ARTIST</label><input value={artist} onChange={event => setArtist(event.target.value)} placeholder="Artist name"/></div>
        <div className="admin-audio-grid">
          <div className="field"><label>LANGUAGE</label><select value={language} onChange={event => setLanguage(event.target.value)}>{["Hindi","Punjabi","English","Haryanvi","Rajasthani","Bhojpuri","Marathi","Tamil","Telugu","Gujarati","Other"].map(value => <option key={value}>{value}</option>)}</select></div>
          <div className="field"><label>GENRE</label><select value={genre} onChange={event => setGenre(event.target.value)}>{["Punjabi","Bollywood","EDM","English Pop","Hip-Hop","Bhangra","Regional","Other"].map(value => <option key={value}>{value}</option>)}</select></div>
          <div className="field"><label>MOOD / CATEGORY</label><select value={mood} onChange={event => setMood(event.target.value)}>{["Party","Wedding","Sad","Gym / Workout","Chill","Romantic","Retro","Dance"].map(value => <option key={value}>{value}</option>)}</select></div>
          <div className="field"><label>BPM</label><input type="number" min="1" max="300" value={bpm} onChange={event => setBpm(event.target.value)} placeholder="e.g. 122"/></div>
        </div>
        <div className="admin-segment-box"><b>PRE-SELECTED DJ SEGMENT</b><p>Set the section that should play in the approved set.</p><div className="admin-audio-grid"><div className="field"><label>START (SECONDS)</label><input type="number" min="0" value={start} onChange={event => setStart(event.target.value)}/></div><div className="field"><label>END (SECONDS · OPTIONAL)</label><input type="number" min="1" value={end} onChange={event => setEnd(event.target.value)} placeholder="Full track"/></div><div className="field"><label>FULL DURATION (SECONDS)</label><input type="number" min="1" value={duration} onChange={event => setDuration(event.target.value)} placeholder="Optional"/></div></div></div>
        <div className="field"><label>LICENSED AUDIO FILE *</label><input id="audio-upload" type="file" accept="audio/*,.mp3,.wav,.m4a,.ogg,.aac,.flac" required onChange={event => setFile(event.target.files?.[0] || null)}/><small>Upload only audio you own or have permission to stream. MP3, WAV, M4A and other browser-supported formats.</small></div>
        <div className="field"><label>ARTWORK URL (OPTIONAL)</label><input value={artwork} onChange={event => setArtwork(event.target.value)} placeholder="https://..."/></div>
        <label className="admin-publish-toggle"><input type="checkbox" checked={publish} onChange={event => setPublish(event.target.checked)}/> Publish immediately to the DJ library</label>
        <button className="btn btn-primary" disabled={saving || !file}><Upload size={16}/> {saving ? "Uploading…" : "Upload track to library"}</button>
      </form>
      <aside className="panel admin-audio-note"><span className="eyebrow">HOW IT WORKS</span><h3>Curate once. Play every set.</h3><p>Each uploaded track is stored in your AFTERHOURS audio bucket. The database keeps its metadata, language, mood and segment timestamps.</p><ul><li>DJ Studio only loads published tracks.</li><li>Approve & Play sends the selected queue to the persistent player.</li><li>The player stops each song at its saved segment end and advances to the next track.</li></ul><p className="fine-print">Use only music with the necessary streaming and public-performance rights. Public bucket URLs are accessible to anyone who has the URL.</p></aside>
    </div>}
  </>;
}
