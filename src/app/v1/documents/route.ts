import { NextRequest, NextResponse } from "next/server";
import { indexDocument } from "@/lib/search-engine";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, html } = body;

    if (!id || !html) {
      return NextResponse.json(
        { error: "Missing required fields: id, html" },
        { status: 400 }
      );
    }

    const doc = indexDocument(id, html);
    return NextResponse.json(
      { id: doc.id, title: doc.title },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}