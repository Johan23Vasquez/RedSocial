import { NextRequest, NextResponse } from "next/server";
import getDb from "../../../lib/blogDb";
import { revalidateTag } from "next/cache";

export async function GET() {
  const db = getDb();
  const posts = db.prepare(
    `SELECT id, author, content, image_url, likes, created_at
     FROM posts ORDER BY created_at DESC LIMIT 50`
  ).all();
  return NextResponse.json(posts);
}

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const author = (formData.get("author") as string) || "Anónimo";
  const content = formData.get("content") as string;
  const imageFile = formData.get("image") as File | null;

  if (!content?.trim()) {
    return NextResponse.json({ error: "El contenido es requerido" }, { status: 400 });
  }

  let image_url: string | null = null;

  if (imageFile && imageFile.size > 0) {
    const { writeFile, mkdir } = await import("fs/promises");
    const { join } = await import("path");
    const bytes = await imageFile.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filename = `${Date.now()}-${imageFile.name.replace(/\s/g, "_")}`;
    const uploadDir = join(process.cwd(), "public/uploads");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(join(uploadDir, filename), buffer);
    image_url = `/uploads/${filename}`;
  }

  const db = getDb();
  const result = db.prepare(
    `INSERT INTO posts (author, content, image_url) VALUES (?, ?, ?)`
  ).run(author, content.trim(), image_url);

  const newPost = db.prepare(`SELECT * FROM posts WHERE id = ?`).get(result.lastInsertRowid);
 revalidateTag("posts", "page");
  return NextResponse.json(newPost, { status: 201 });
}