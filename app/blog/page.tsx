"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { parseEmojis } from "./emojis";

const EMOJIS = ["😄", "😢", "😡", "🤩"];

export default function BlogPage() {
  const router = useRouter();
  const [user, setUser] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [emoji, setEmoji] = useState(EMOJIS[0]);
  const [imgFile, setImgFile] = useState<File | null>(null);
  const [imgPreview, setImgPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    const u = localStorage.getItem("blog_user");
    if (!u) { router.push("/login"); return; }
    setUser(u);
  }, [router]);

  function handleImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImgFile(file);
    setImgPreview(URL.createObjectURL(file));
  }

  async function handlePost(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setLoading(true);
    const fd = new FormData();
    fd.append("author", user);
    fd.append("title", title.trim());
    fd.append("content", content.trim());
    fd.append("emoji", emoji);
    if (imgFile) fd.append("image", imgFile);
    await fetch("/api/blog", { method: "POST", body: fd });
    setTitle("");
    setContent("");
    setEmoji(EMOJIS[0]);
    setImgFile(null);
    setImgPreview(null);
    setLoading(false);
    setOk(true);
    setTimeout(() => setOk(false), 3000);
  }

  function handleLogout() {
    localStorage.removeItem("blog_user");
    router.push("/login");
  }

  return (
    <div className="feed-wrapper">
      <header className="topbar">
        <div className="logo">◈ Blog</div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ color: "var(--muted)", fontSize: "0.85rem" }}>👤 {user}</span>
          <button className="logout-btn" onClick={handleLogout}>Salir</button>
        </div>
      </header>

      <main className="feed-main">
        {/* Formulario */}
        <form className="new-post-form" onSubmit={handlePost}>
          <h2 className="form-title">✍️ Nueva entrada</h2>

          <div className="emoji-row">
            {EMOJIS.map((em) => (
              <button key={em} type="button"
                className={`emoji-btn${emoji === em ? " selected" : ""}`}
                onClick={() => setEmoji(em)}>{em}
              </button>
            ))}
          </div>

          <input className="input" placeholder="Título" value={title}
            onChange={(e) => setTitle(e.target.value)} maxLength={80} required />

          <textarea
            className="textarea"
            placeholder="Escribe tu entrada... (Prueba con T_T o <3)"
            value={content}
            onChange={(e) => {
              const textParsed = parseEmojis(e.target.value);
              setContent(textParsed);
            }}
            rows={4}
            maxLength={1000}
            required
          />
          {imgPreview && (
            <div className="image-preview-wrap">
              <img src={imgPreview} className="image-preview" alt="preview" />
              <button type="button" className="remove-image"
                onClick={() => { setImgFile(null); setImgPreview(null); }}>✕</button>
            </div>
          )}

          <label className="upload-btn" style={{ alignSelf: "flex-start" }}>
            📎 Imagen
            <input type="file" accept="image/*" onChange={handleImage} style={{ display: "none" }} />
          </label>

          <div className="form-actions">
            <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{content.length}/1000</span>
            <button className="submit-btn" type="submit" disabled={loading || !title.trim() || !content.trim()}>
              {loading ? "Publicando…" : "Publicar →"}
            </button>
          </div>

          {ok && <p style={{ color: "#22c55e", fontSize: "0.85rem" }}>✓ Entrada publicada correctamente</p>}
        </form>

        {/* Navegación a los modelos de caché */}
        <div className="cache-tabs">
          <Link href="/blog/ssg">
            <button className="cache-tab">
              <span className="cache-dot" style={{ background: "#22c55e" }} />SSG
            </button>
          </Link>
          <Link href="/blog/isr">
            <button className="cache-tab">
              <span className="cache-dot" style={{ background: "#f59e0b" }} />ISR
            </button>
          </Link>
          <Link href="/blog/ssr">
            <button className="cache-tab">
              <span className="cache-dot" style={{ background: "#6366f1" }} />SSR
            </button>
          </Link>
        </div>

        <p style={{ color: "var(--muted)", fontSize: "0.82rem", textAlign: "center" }}>
          Haz clic en cada modelo para ver cómo se comporta el caché
        </p>
      </main>
    </div>
  );
}