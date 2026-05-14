import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { ensureLoaded, getDocument } from "@/lib/search-engine";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  ensureLoaded();
  const { id } = await params;

  // First check if the document exists in the search index
  const doc = getDocument(id);
  if (!doc) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  // Read the raw HTML file for proper rendering
  const filePath = path.join(process.cwd(), "data", `${id}.html`);
  try {
    const rawHtml = fs.readFileSync(filePath, "utf-8");
    return NextResponse.json({
      id: doc.id,
      title: doc.title,
      html: rawHtml,
    });
  } catch {
    return NextResponse.json({
      id: doc.id,
      title: doc.title,
      html: `<p>${doc.content}</p>`,
    });
  }
}