import { NextRequest, NextResponse } from "next/server";
import getDb from "../../../lib/db";
import { revalidateTag } from "next/cache";

export async function POST(req: NextRequest) {
  const { postId, session } = await req.json();
  if (!postId || !session) {
    return NextResponse.json({ error: "Faltan datos" }, { status: 400 });
  }

  const db = getDb();
  const existing = db.prepare(
    `SELECT 1 FROM liked_posts WHERE post_id = ? AND session = ?`
  ).get(postId, session);

  if (existing) {
    db.prepare(`DELETE FROM liked_posts WHERE post_id = ? AND session = ?`).run(postId, session);
    db.prepare(`UPDATE posts SET likes = likes - 1 WHERE id = ? AND likes > 0`).run(postId);
  } else {
    db.prepare(`INSERT INTO liked_posts (post_id, session) VALUES (?, ?)`).run(postId, session);
    db.prepare(`UPDATE posts SET likes = likes + 1 WHERE id = ?`).run(postId);
  }

  const post = db.prepare(`SELECT likes FROM posts WHERE id = ?`).get(postId) as { likes: number };
  revalidateTag("posts");
  return NextResponse.json({ likes: post.likes, liked: !existing });
}