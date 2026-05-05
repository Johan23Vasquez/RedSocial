import { NextRequest, NextResponse } from "next/server";
import getBlogDb from "@/lib/blogDb";

export async function GET() {
  const db = getBlogDb();
  const entries = db.prepare(
    `SELECT id, author, title, content, emoji, image_url, created_at
     FROM blog_entries ORDER BY created_at DESC LIMIT 5`
  ).all();
  return NextResponse.json(entries);
}

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const author  = formData.get("author")  as string;
  const title   = formData.get("title")   as string;
  const content = formData.get("content") as string;
  const emoji   = formData.get("emoji")   as string || "😄";
  const imageFile = formData.get("image") as File | null;

  if (!title?.trim() || !content?.trim()) {
    return NextResponse.json({ error: "Faltan datos" }, { status: 400 });
  }

  let image_url: string | null = null;
  if (imageFile && imageFile.size > 0) {
    const { writeFile, mkdir } = await import("fs/promises");
    const { join } = await import("path");
    const bytes = await imageFile.arrayBuffer();
    const filename = `${Date.now()}-${imageFile.name.replace(/\s/g, "_")}`;
    const uploadDir = join(process.cwd(), "public/uploads");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(join(uploadDir, filename), Buffer.from(bytes));
    image_url = `/uploads/${filename}`;
  }

  const db = getBlogDb();
  db.prepare(
    `INSERT INTO blog_entries (author, title, content, emoji, image_url)
     VALUES (?, ?, ?, ?, ?)`
  ).run(author, title.trim(), content.trim(), emoji, image_url);

  return NextResponse.json({ ok: true }, { status: 201 });
}