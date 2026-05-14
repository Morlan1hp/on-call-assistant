import { NextRequest, NextResponse } from "next/server";
import { searchKeyword, ensureLoaded } from "@/lib/search-engine";

export async function GET(request: NextRequest) {
  ensureLoaded();

  const q = request.nextUrl.searchParams.get("q");

  if (q === null) {
    return NextResponse.json(
      { error: "Missing query parameter: q" },
      { status: 400 }
    );
  }

  const results = searchKeyword(q);
  return NextResponse.json({ query: q, results });
}