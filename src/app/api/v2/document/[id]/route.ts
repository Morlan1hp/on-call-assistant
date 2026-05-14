import { NextRequest, NextResponse } from "next/server";
import { getDocument } from "@/lib/semantic-search";
import { ensureLoaded } from "@/lib/search-engine";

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
  return NextResponse.json(doc);
}