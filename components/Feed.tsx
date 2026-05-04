"use client";
import { useEffect, useRef, useState, useCallback } from "react";

interface Post {
  id: number; author: string; content: string;
  image_url: string | null; likes: number; created_at: string;
}

function getSession(): string {
  let s = localStorage.getItem("session_id");
  if (!s) { s = Math.random().toString(36).slice(2); localStorage.setItem("session_id", s); }
  return s;
}

function timeAgo(dateStr: string): string {
  const diff = (Date.now() - new Date(dateStr + "Z").getTime()) / 1000;
  if (diff < 60) return `hace ${Math.floor(diff)}s`;
  if (diff < 3600) return `hace ${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `hace ${Math.floor(diff / 3600)}h`;
  return `hace ${Math.floor(diff / 86400)}d`;
}

function PostCard({ post, session }: { post: Post; session: string }) {
  const [likes, setLikes] = useState(post.likes);
  const [liked, setLiked] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(`liked_${post.id}`) === "1") setLiked(true);
  }, [post.id]);

  async function toggleLike() {
    if (loading) return;
    setLoading(true);
    const res = await fetch("/api/likes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId: post.id, session }),
    });
    const data = await res.json();
    setLikes(data.likes);
    setLiked(data.liked);
    localStorage.setItem(`liked_${post.id}`, data.liked ? "1" : "0");
    setLoading(false);
  }

  const initials = post.author.slice(0, 2).toUpperCase();
  const hue = (post.author.charCodeAt(0) * 37) % 360;

  return (
    <article className="post-card">
      <header className="post-header">
        <div className="avatar" style={{ background: `hsl(${hue},60%,55%)` }}>{initials}</div>
        <div className="post-meta">
          <span className="post-author">{post.author}</span>
          <span className="post-time">{timeAgo(post.created_at)}</span>
        </div>
      </header>
      <p className="post-content">{post.content}</p>
      {post.image_url && (
        <div className="post-image-wrap">
          <img src={post.image_url} alt="imagen" className="post-image" />
        </div>
      )}
      <footer className="post-footer">
        <button className={`like-btn${liked ? " liked" : ""}`} onClick={toggleLike} disabled={loading}>
          <span>{liked ? "❤️" : "🤍"}</span><span>{likes}</span>
        </button>
      </footer>
    </article>
  );
}

function NewPostForm({ onPost }: { onPost: () => void }) {
  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function handleImage(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setImage(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setLoading(true);
    const fd = new FormData();
    fd.append("author", author.trim() || "Anónimo");
    fd.append("content", content.trim());
    if (image) fd.append("image", image);
    await fetch("/api/posts", { method: "POST", body: fd });
    setContent(""); setAuthor(""); setImage(null); setPreview(null);
    if (fileRef.current) fileRef.current.value = "";
    setLoading(false);
    onPost();
  }

  return (
    <form className="new-post-form" onSubmit={handleSubmit}>
      <h2 className="form-title">✍️ Nuevo post</h2>
      <input className="input" placeholder="Tu nombre (opcional)" value={author}
        onChange={(e) => setAuthor(e.target.value)} maxLength={50} />
      <textarea className="textarea" placeholder="¿Qué estás pensando?" value={content}
        onChange={(e) => setContent(e.target.value)} rows={3} maxLength={500} required />
      {preview && (
        <div className="image-preview-wrap">
          <img src={preview} className="image-preview" alt="preview" />
          <button type="button" className="remove-image"
            onClick={() => { setPreview(null); setImage(null); if (fileRef.current) fileRef.current.value = ""; }}>✕</button>
        </div>
      )}
      <div className="form-actions">
        <label className="upload-btn">📎 Imagen
          <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} style={{ display: "none" }} />
        </label>
        <button className="submit-btn" type="submit" disabled={loading || !content.trim()}>
          {loading ? "Publicando…" : "Publicar →"}
        </button>
      </div>
    </form>
  );
}

export default function Feed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState(10);
  const session = typeof window !== "undefined" ? getSession() : "";

  const fetchPosts = useCallback(async () => {
    const res = await fetch("/api/posts", { cache: "no-store" });
    setPosts(await res.json());
    setLoading(false);
    setCountdown(10);
  }, []);

  useEffect(() => {
    fetchPosts();
    const tick = setInterval(() => {
      setCountdown((c) => { if (c <= 1) { fetchPosts(); return 10; } return c - 1; });
    }, 1000);
    return () => clearInterval(tick);
  }, [fetchPosts]);

  return (
    <div className="feed-wrapper">
      <header className="topbar">
        <div className="logo">◈ SocialISR</div>
        <div className="refresh-badge" onClick={fetchPosts}>
          <span>↻</span>
          <span>Actualiza en <strong>{countdown}s</strong></span>
        </div>
      </header>
      <main className="feed-main">
        <NewPostForm onPost={fetchPosts} />
        <section className="posts-section">
          <h2 className="section-title">Feed</h2>
          {loading && <p className="loading-msg">Cargando posts…</p>}
          {!loading && posts.length === 0 && <p className="empty-msg">¡Sé el primero en publicar!</p>}
          {posts.map((p) => <PostCard key={p.id} post={p} session={session} />)}
        </section>
      </main>
    </div>
  );
}