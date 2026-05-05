import { revalidatePath } from "next/cache";

interface Entry {
  id: number; author: string; title: string;
  content: string; emoji: string;
  image_url: string | null; created_at: string;
}

export default async function SSGPage() {
  const res = await fetch("http://localhost:3000/api/blog", {
    cache: "force-cache",
  });
  const entries: Entry[] = await res.json();

  return (
    <main className="feed-main">
      <div className="cache-header">
        <span className="cache-badge" style={{ background: "#22c55e" }}>SSG</span>
        <p className="cache-desc">force-cache — generado una vez en el build. No cambia hasta el próximo build.</p>
      </div>
      <div className="posts-section">
        {entries.length === 0 && <p className="empty-msg">Sin entradas aún</p>}
        {entries.map((e) => (
          <article key={e.id} className="post-card">
            <div className="post-header">
              <div className="avatar" style={{ background: `hsl(${e.author.charCodeAt(0) * 37 % 360},60%,55%)` }}>
                {e.author.slice(0, 2).toUpperCase()}
              </div>
              <div className="post-meta">
                <span className="post-author">{e.emoji} {e.author}</span>
                <span className="post-time">{e.created_at}</span>
              </div>
            </div>
            <h3 style={{ fontFamily: "Syne,sans-serif", color: "var(--text)" }}>{e.title}</h3>
            <p className="post-content">{e.content}</p>
            {e.image_url && (
              <div className="post-image-wrap">
                <img src={e.image_url} alt="imagen" className="post-image" />
              </div>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}