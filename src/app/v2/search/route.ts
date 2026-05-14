import { NextRequest, NextResponse } from "next/server";
import { semanticSearch } from "@/lib/semantic-search";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q");

  if (q === null) {
    return NextResponse.json(
      { error: "Missing query parameter: q" },
      { status: 400 }
    );
  }

  const results = await semanticSearch(q);

  return NextResponse.json({ query: q, results });
}