import fs from "fs";
import path from "path";

interface Document {
  id: string;
  title: string;
  content: string;
}

const DATA_DIR = path.join(process.cwd(), "data");

// In-memory document store
const documents = new Map<string, Document>();

function stripHtml(html: string): string {
  // Remove script tags and their content
  let cleaned = html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ");
  // Remove style tags
  cleaned = cleaned.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ");
  // Remove all HTML tags
  cleaned = cleaned.replace(/<[^>]+>/g, " ");
  // Decode named HTML entities
  cleaned = cleaned.replace(/&amp;/g, "&");
  cleaned = cleaned.replace(/&lt;/g, "<");
  cleaned = cleaned.replace(/&gt;/g, ">");
  cleaned = cleaned.replace(/&quot;/g, '"');
  cleaned = cleaned.replace(/&#39;/g, "'");
  cleaned = cleaned.replace(/&vert;/g, "|");
  cleaned = cleaned.replace(/&comma;/g, ",");
  cleaned = cleaned.replace(/&period;/g, ".");
  cleaned = cleaned.replace(/&colon;/g, ":");
  // Decode numeric HTML entities (&#38; → &, etc.)
  cleaned = cleaned.replace(/&#(\d+);/g, (_match, code: string) => {
    return String.fromCharCode(parseInt(code, 10));
  });
  // Normalize whitespace
  cleaned = cleaned.replace(/\s+/g, " ").trim();
  return cleaned;
}

function extractTitle(html: string): string {
  const match = html.match(/<title>([^<]*)<\/title>/i);
  return match ? match[1].trim() : "Untitled";
}

export function indexDocument(id: string, html: string): Document {
  const title = extractTitle(html);
  const content = stripHtml(html);
  const doc: Document = { id, title, content };
  documents.set(id, doc);
  return doc;
}

export function getDocument(id: string): Document | undefined {
  return documents.get(id);
}

export function searchKeyword(query: string): Array<{
  id: string;
  title: string;
  snippet: string;
  score: number;
}> {
  if (!query.trim()) return [];

  const q = query.toLowerCase();
  const results: Array<{
    id: string;
    title: string;
    snippet: string;
    score: number;
  }> = [];

  for (const [id, doc] of documents.entries()) {
    const contentLower = doc.content.toLowerCase();
    const titleLower = doc.title.toLowerCase();

    // Check if query appears in content or title
    const contentIndex = contentLower.indexOf(q);
    const titleIndex = titleLower.indexOf(q);

    if (contentIndex === -1) {
      // Also check for "&" character match specifically
      if (q === "&" && doc.content.includes("&")) {
        // This is handled above by contentIndex
      } else {
        continue;
      }
    }

    // Calculate score: title match > content match, early position = higher score
    let score = 0;
    if (titleIndex >= 0) {
      score += 10 / (1 + titleIndex);
    }
    if (contentIndex >= 0) {
      score += 1 / (1 + contentIndex);
    }

    // Generate snippet
    let snippet = "";
    if (contentIndex >= 0) {
      const start = Math.max(0, contentIndex - 50);
      const end = Math.min(doc.content.length, contentIndex + query.length + 80);
      const prefix = start > 0 ? "..." : "";
      const suffix = end < doc.content.length ? "..." : "";
      snippet = prefix + doc.content.slice(start, end) + suffix;
    } else {
      snippet = doc.content.slice(0, 150);
    }

    results.push({ id, title: doc.title, snippet, score });
  }

  // Sort by score descending
  results.sort((a, b) => b.score - a.score);
  return results;
}

// Load all SOP files from data directory on startup
export function loadAllSops(): Document[] {
  const loaded: Document[] = [];
  if (!fs.existsSync(DATA_DIR)) return loaded;

  const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith(".html"));
  for (const file of files) {
    const html = fs.readFileSync(path.join(DATA_DIR, file), "utf-8");
    const id = file.replace(".html", "");
    const doc = indexDocument(id, html);
    loaded.push(doc);
  }
  return loaded;
}

// Pre-load SOPs
export function ensureLoaded() {
  documents.clear();
  loadAllSops();
}