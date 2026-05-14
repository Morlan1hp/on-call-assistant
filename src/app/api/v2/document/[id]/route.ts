import { NextRequest, NextResponse } from "next/server";
import { getDocument } from "@/lib/semantic-search";
import { ensureLoaded } from "@/lib/search-engine";
import fs from "fs";
import path from "path";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  ensureLoaded();
  const { id } = await params;
  const doc = getDocument(id);
  if (!doc) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  // Read the raw HTML file for proper rendering
  const filePath = path.join(process.cwd(), "data", `${id}.html`);
  try {
    const rawHtml = fs.readFileSync(filePath, "utf-8");
    // Extract only the body content, stripping outer html/head/body tags
    const bodyMatch = rawHtml.match(/<body[^>]*>([\s\S]*)<\/body>/i);
    const innerHtml = bodyMatch ? bodyMatch[1].trim() : rawHtml;
    return NextResponse.json({
      id: doc.id,
      title: doc.title,
      html: innerHtml,
    });
  } catch {
    return NextResponse.json({
      id: doc.id,
      title: doc.title,
      html: `<p>${doc.content}</p>`,
    });
  }
}