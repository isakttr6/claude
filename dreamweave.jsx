import { useState, useRef } from "react";

const AGE_OPTIONS = [
  { val: "2-4", label: "Toddler (2–4)" },
  { val: "5-7", label: "Young (5–7)" },
  { val: "8-11", label: "Older kid (8–11)" },
];

const LESSONS = ["Kindness","Bravery","Sharing","Honesty","Patience","Curiosity","Perseverance"];
const SIDEKICKS = [
  { val: "a friendly dragon", emoji: "🐉", label: "Dragon" },
  { val: "a talking cat", emoji: "🐱", label: "Cat" },
  { val: "a tiny wizard", emoji: "🧙", label: "Wizard" },
  { val: "a brave puppy", emoji: "🐶", label: "Puppy" },
  { val: "a singing robot", emoji: "🤖", label: "Robot" },
  { val: "a mischievous fairy", emoji: "🧚", label: "Fairy" },
];

const THEMES = ["🐲 Dragons","🚀 Space","🌊 Ocean","🌲 Forest","🦄 Unicorns","🏰 Castle","🦕 Dinosaurs","🍄 Mushroom world"];

export default function App() {
  const [name, setName] = useState("");
  const [theme, setTheme] = useState("");
  const [age, setAge] = useState("5-7");
  const [lesson, setLesson] = useState("Kindness");
  const [sidekick, setSidekick] = useState("");
  const [story, setStory] = useState("");
  const [storyTitle, setStoryTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);
  const storyRef = useRef("");

  async function generate() {
    if (!name.trim()) { setError("Please enter your child's name!"); return; }
    if (!theme.trim()) { setError("Please enter a story theme!"); return; }
    setError("");
    setStory("");
    setStoryTitle("");
    setDone(false);
    setLoading(true);
    storyRef.current = "";

    const sidekickLine = sidekick ? ` Include ${sidekick} as a fun sidekick.` : "";
    const prompt = `Write a magical bedtime story (about 280 words) for a child named ${name}, aged ${age}. Theme: ${theme}.${sidekickLine} Weave in the value of ${lesson.toLowerCase()} naturally. Use warm, age-appropriate language. First line: just the story title (creative, no label). Then a blank line. Then the story. End with a cozy, sleepy conclusion.`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          stream: true,
          messages: [{ role: "user", content: prompt }],
        }),
      });

      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let full = "";

      while (true) {
        const { done: d, value } = await reader.read();
        if (d) break;
        const lines = dec.decode(value).split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") continue;
            try {
              const j = JSON.parse(data);
              if (j.type === "content_block_delta" && j.delta?.text) {
                full += j.delta.text;
                storyRef.current = full;
                // Extract title from first line
                const parts = full.split("\n");
                if (parts.length > 1) {
                  setStoryTitle(parts[0].trim());
                  setStory(parts.slice(2).join("\n"));
                } else {
                  setStory(full);
                }
              }
            } catch {}
          }
        }
      }
      setDone(true);
    } catch (e) {
      setError("Something went wrong. Please try again!");
    }
    setLoading(false);
  }

  function copyStory() {
    navigator.clipboard.writeText(storyRef.current);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const showStory = storyTitle || story;

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(160deg, #0e0c1e 0%, #16122e 50%, #0e0c1e 100%)",
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      color: "#f0eeff",
      padding: "0",
    }}>
      {/* Stars bg */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        backgroundImage: [
          "radial-gradient(1px 1px at 8% 15%, rgba(255,255,255,0.7) 0%, transparent 100%)",
          "radial-gradient(1.5px 1.5px at 22% 55%, rgba(255,255,255,0.5) 0%, transparent 100%)",
          "radial-gradient(1px 1px at 38% 8%, rgba(255,255,255,0.6) 0%, transparent 100%)",
          "radial-gradient(1px 1px at 52% 78%, rgba(255,255,255,0.4) 0%, transparent 100%)",
          "radial-gradient(1.5px 1.5px at 68% 25%, rgba(255,255,255,0.7) 0%, transparent 100%)",
          "radial-gradient(1px 1px at 78% 65%, rgba(255,255,255,0.5) 0%, transparent 100%)",
          "radial-gradient(1px 1px at 91% 12%, rgba(255,255,255,0.6) 0%, transparent 100%)",
          "radial-gradient(1px 1px at 14% 82%, rgba(255,255,255,0.4) 0%, transparent 100%)",
          "radial-gradient(1.5px 1.5px at 45% 42%, rgba(255,255,255,0.5) 0%, transparent 100%)",
          "radial-gradient(1px 1px at 87% 48%, rgba(255,255,255,0.3) 0%, transparent 100%)",
        ].join(","),
      }} />

      {/* Purple glow top-left */}
      <div style={{ position:"fixed", top:-150, left:-150, width:500, height:500, borderRadius:"50%", background:"radial-gradient(circle, rgba(83,74,183,0.18) 0%, transparent 70%)", pointerEvents:"none", zIndex:0 }} />
      {/* Teal glow bottom-right */}
      <div style={{ position:"fixed", bottom:-150, right:-150, width:450, height:450, borderRadius:"50%", background:"radial-gradient(circle, rgba(29,158,117,0.12) 0%, transparent 70%)", pointerEvents:"none", zIndex:0 }} />

      <div style={{ position:"relative", zIndex:1, maxWidth:640, margin:"0 auto", padding:"2rem 1.25rem 4rem" }}>

        {/* Header */}
        <div style={{ textAlign:"center", paddingBottom:"2.5rem" }}>
          <div style={{ fontSize:"3rem", marginBottom:".5rem" }}>🌙</div>
          <h1 style={{ fontFamily:"Georgia, serif", fontSize:"clamp(2rem,5vw,2.8rem)", fontWeight:700, background:"linear-gradient(135deg, #f0eeff, #AFA9EC, #5DCAA5)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text", marginBottom:".5rem", lineHeight:1.2 }}>
            Dreamweave
          </h1>
          <p style={{ color:"#9b94cc", fontSize:".95rem", lineHeight:1.6 }}>
            A personalized bedtime story for your little one — in seconds ✨
          </p>
        </div>

        {/* Card */}
        <div style={{ background:"rgba(26,21,53,0.85)", border:"1px solid rgba(127,119,221,0.25)", borderRadius:24, padding:"1.75rem", backdropFilter:"blur(12px)" }}>

          {/* Name + Theme */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1rem", marginBottom:"1.25rem" }}>
            <div>
              <Label>Child's name</Label>
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Sofia" />
            </div>
            <div>
              <Label>Story theme</Label>
              <Input value={theme} onChange={e => setTheme(e.target.value)} placeholder="e.g. dragons, space" />
            </div>
          </div>

          {/* Quick themes */}
          <div style={{ display:"flex", flexWrap:"wrap", gap:".4rem", marginBottom:"1.4rem" }}>
            {THEMES.map(t => {
              const val = t.split(" ").slice(1).join(" ");
              const active = theme.toLowerCase() === val.toLowerCase();
              return (
                <button key={t} onClick={() => setTheme(val)} style={{
                  background: active ? "rgba(127,119,221,0.25)" : "rgba(255,255,255,0.05)",
                  border: `1px solid ${active ? "#7F77DD" : "rgba(127,119,221,0.2)"}`,
                  borderRadius:"2rem", padding:".3rem .75rem",
                  color: active ? "#AFA9EC" : "#6b64a0",
                  fontSize:".78rem", fontWeight:600, cursor:"pointer",
                }}>
                  {t}
                </button>
              );
            })}
          </div>

          {/* Age */}
          <Label>Age group</Label>
          <div style={{ display:"flex", gap:".6rem", marginBottom:"1.4rem", flexWrap:"wrap" }}>
            {AGE_OPTIONS.map(a => (
              <button key={a.val} onClick={() => setAge(a.val)} style={{
                flex:1, minWidth:100,
                background: age === a.val ? "rgba(127,119,221,0.22)" : "rgba(255,255,255,0.05)",
                border: `1px solid ${age === a.val ? "#7F77DD" : "rgba(127,119,221,0.2)"}`,
                borderRadius:12, padding:".6rem .5rem",
                color: age === a.val ? "#AFA9EC" : "#6b64a0",
                fontSize:".83rem", fontWeight:700, cursor:"pointer",
              }}>
                {a.label}
              </button>
            ))}
          </div>

          {/* Lesson */}
          <Label>Lesson to teach</Label>
          <div style={{ display:"flex", flexWrap:"wrap", gap:".5rem", marginBottom:"1.4rem" }}>
            {LESSONS.map(l => (
              <Chip key={l} active={lesson === l} onClick={() => setLesson(l)}>{l}</Chip>
            ))}
          </div>

          {/* Sidekick */}
          <Label>Fun sidekick (optional)</Label>
          <div style={{ display:"flex", flexWrap:"wrap", gap:".5rem", marginBottom:"1.5rem" }}>
            {SIDEKICKS.map(s => (
              <button key={s.val} onClick={() => setSidekick(sidekick === s.val ? "" : s.val)} style={{
                background: sidekick === s.val ? "rgba(29,158,117,0.2)" : "rgba(255,255,255,0.05)",
                border: `1px solid ${sidekick === s.val ? "#1D9E75" : "rgba(127,119,221,0.2)"}`,
                borderRadius:"2rem", padding:".38rem .85rem",
                color: sidekick === s.val ? "#5DCAA5" : "#6b64a0",
                fontSize:".82rem", fontWeight:700, cursor:"pointer",
                display:"flex", alignItems:"center", gap:".35rem",
              }}>
                <span>{s.emoji}</span> {s.label}
              </button>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div style={{ background:"rgba(162,45,45,0.15)", border:"1px solid rgba(162,45,45,0.3)", borderRadius:10, padding:".7rem 1rem", color:"#f09595", fontSize:".88rem", marginBottom:"1rem" }}>
              {error}
            </div>
          )}

          {/* Generate button */}
          <button onClick={generate} disabled={loading} style={{
            width:"100%", padding:"1rem",
            background: loading ? "rgba(83,74,183,0.4)" : "linear-gradient(135deg, #534AB7, #7F77DD)",
            border:"none", borderRadius:16,
            fontFamily:"Georgia, serif", fontSize:"1.1rem", fontWeight:700,
            color:"white", cursor: loading ? "not-allowed" : "pointer",
            boxShadow: loading ? "none" : "0 4px 20px rgba(83,74,183,0.4)",
            transition:"all .2s",
          }}>
            {loading ? "✨ Writing your story..." : "✨ Create My Story"}
          </button>
        </div>

        {/* Story output */}
        {showStory && (
          <div style={{ marginTop:"1.5rem", background:"rgba(26,21,53,0.85)", border:"1px solid rgba(127,119,221,0.25)", borderRadius:24, overflow:"hidden", backdropFilter:"blur(12px)" }}>
            {/* Story header */}
            <div style={{ background:"linear-gradient(135deg, rgba(38,33,92,0.8), rgba(30,24,64,0.8))", borderBottom:"1px solid rgba(127,119,221,0.2)", padding:"1.25rem 1.75rem", display:"flex", alignItems:"center", gap:"1rem" }}>
              <div style={{ fontSize:"1.5rem" }}>📖</div>
              <div>
                <div style={{ fontFamily:"Georgia, serif", fontSize:"1.05rem", fontWeight:700, color:"#AFA9EC", lineHeight:1.3 }}>
                  {storyTitle || name + "'s Story"}
                </div>
                <div style={{ fontSize:".75rem", color:"#6b64a0", marginTop:".2rem" }}>
                  {[age, lesson, theme, sidekick].filter(Boolean).join(" · ")}
                </div>
              </div>
            </div>

            {/* Story body */}
            <div style={{ padding:"1.5rem 1.75rem" }}>
              <p style={{
                fontSize:".97rem", lineHeight:2, color:"#e8e2ff",
                whiteSpace:"pre-wrap", margin:0,
              }}>
                {story}
                {loading && <span style={{ borderRight:"2px solid #7F77DD", marginLeft:2, animation:"none", color:"transparent" }}>|</span>}
              </p>
            </div>

            {/* Actions */}
            {done && (
              <div style={{ padding:"0 1.75rem 1.5rem", display:"flex", gap:".75rem", flexWrap:"wrap" }}>
                <ActionBtn onClick={copyStory}>{copied ? "✅ Copied!" : "📋 Copy story"}</ActionBtn>
                <ActionBtn onClick={generate}>🔄 New version</ActionBtn>
                <ActionBtn onClick={() => {
                  const text = storyRef.current;
                  const blob = new Blob([text], { type: "text/plain" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url; a.download = `${name || "story"}-bedtime-story.txt`; a.click();
                }} style={{ background:"rgba(29,158,117,0.15)", borderColor:"rgba(29,158,117,0.3)", color:"#5DCAA5" }}>
                  ⬇️ Download story
                </ActionBtn>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <p style={{ textAlign:"center", color:"#3d3560", fontSize:".75rem", marginTop:"2rem" }}>
          Dreamweave · Powered by Claude AI · Made with ✨
        </p>
      </div>
    </div>
  );
}

function Label({ children }) {
  return (
    <div style={{ fontSize:".72rem", fontWeight:800, textTransform:"uppercase", letterSpacing:".08em", color:"#6b64a0", marginBottom:".45rem" }}>
      {children}
    </div>
  );
}

function Input({ value, onChange, placeholder }) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        width:"100%", background: focused ? "rgba(127,119,221,0.1)" : "rgba(255,255,255,0.05)",
        border:`1px solid ${focused ? "#7F77DD" : "rgba(127,119,221,0.2)"}`,
        borderRadius:12, padding:".7rem .9rem",
        color:"#f0eeff", fontFamily:"inherit", fontSize:".92rem", outline:"none",
        transition:"all .15s",
      }}
    />
  );
}

function Chip({ children, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      background: active ? "rgba(127,119,221,0.22)" : "rgba(255,255,255,0.05)",
      border:`1px solid ${active ? "#7F77DD" : "rgba(127,119,221,0.2)"}`,
      borderRadius:"2rem", padding:".38rem .9rem",
      color: active ? "#AFA9EC" : "#6b64a0",
      fontSize:".82rem", fontWeight:700, cursor:"pointer",
    }}>
      {children}
    </button>
  );
}

function ActionBtn({ children, onClick, style: s }) {
  return (
    <button onClick={onClick} style={{
      display:"flex", alignItems:"center", gap:".4rem",
      background:"rgba(255,255,255,0.06)", border:"1px solid rgba(127,119,221,0.2)",
      borderRadius:10, padding:".5rem 1rem",
      color:"#9b94cc", fontFamily:"inherit", fontSize:".84rem", fontWeight:700, cursor:"pointer",
      ...s,
    }}>
      {children}
    </button>
  );
}
