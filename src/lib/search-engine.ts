import fs from "fs";
import path from "path";

interface Document {
  id: string;
  title: string;
  content: string;
}

interface ParsedDoc {
  id: string;
  title: string;
  h1Headings: string[];
  h2Headings: string[];
  h3Headings: string[];
  bodyText: string;
}

const DATA_DIR = path.join(process.cwd(), "data");

// In-memory document store
const documents = new Map<string, Document>();
const parsedDocs = new Map<string, ParsedDoc>();

function parseHtml(html: string): ParsedDoc {
  // Remove script/style tags
  let cleaned = html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ");
  cleaned = cleaned.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ");

  const title = (html.match(/<title>([^<]*)<\/title>/i) || ["", ""])[1].trim();

  // Extract headings by level
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const h1Headings = h1Match ? [stripHtml(h1Match[1])] : [];

  const h2Regex = /<h2[^>]*>([\s\S]*?)<\/h2>/gi;
  const h2Headings: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = h2Regex.exec(html)) !== null) {
    h2Headings.push(stripHtml(m[1]));
  }

  const h3Regex = /<h3[^>]*>([\s\S]*?)<\/h3>/gi;
  const h3Headings: string[] = [];
  while ((m = h3Regex.exec(html)) !== null) {
    h3Headings.push(stripHtml(m[1]));
  }

  // Body text: everything outside headings, titles
  const bodyText = stripHtml(cleaned);

  return { id: "", title, h1Headings, h2Headings, h3Headings, bodyText };
}

function stripHtml(html: string): string {
  let cleaned = html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ");
  cleaned = cleaned.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ");
  cleaned = cleaned.replace(/<[^>]+>/g, " ");
  // Decode HTML entities
  cleaned = cleaned.replace(/&amp;/g, "&");
  cleaned = cleaned.replace(/&lt;/g, "<");
  cleaned = cleaned.replace(/&gt;/g, ">");
  cleaned = cleaned.replace(/&quot;/g, '"');
  cleaned = cleaned.replace(/&#39;/g, "'");
  cleaned = cleaned.replace(/&vert;/g, "|");
  cleaned = cleaned.replace(/&comma;/g, ",");
  cleaned = cleaned.replace(/&period;/g, ".");
  cleaned = cleaned.replace(/&colon;/g, ":");
  cleaned = cleaned.replace(/&#(\d+);/g, (_m, code: string) =>
    String.fromCharCode(parseInt(code, 10)),
  );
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
  const parsed = parseHtml(html);
  parsed.id = id;
  documents.set(id, doc);
  parsedDocs.set(id, parsed);
  return doc;
}

// Count occurrences with proximity merging
function countTerm(text: string, term: string): number {
  if (!term || !text) return 0;
  const lowerText = text.toLowerCase();
  const lowerTerm = term.toLowerCase();
  let count = 0;
  let lastIdx = -100;
  let pos = 0;
  while (true) {
    const idx = lowerText.indexOf(lowerTerm, pos);
    if (idx === -1) break;
    // Proximity merging: if occurrences are >=20 chars apart, count separately
    if (lastIdx === -100 || idx - lastIdx >= 20) {
      count++;
    }
    lastIdx = idx;
    pos = idx + 1;
  }
  return count;
}

// Context-aware heading scoring: detect if the query term is the PRIMARY topic
// vs a SECONDARY consequence in Chinese headings
function countHeadingTerm(heading: string, term: string): number {
  if (!term || !heading) return 0;
  const lowerHeading = heading.toLowerCase();
  const lowerTerm = term.toLowerCase();
  let score = 0;
  let pos = 0;
  while (true) {
    const idx = lowerHeading.indexOf(lowerTerm, pos);
    if (idx === -1) break;
    // Term found at `idx` within the heading text (length = term.length)
    const termEnd = idx + term.length;
    const headingLen = lowerHeading.length;
    
    // Check if preceded by consequence keywords like 导致, 引起, 引发, 造成
    const prefix = lowerHeading.substring(Math.max(0, idx - 3), idx);
    if (prefix.includes("导致") || prefix.includes("引起") || 
        prefix.includes("引发") || prefix.includes("造成")) {
      // Term is a consequence/secondary - give lower weight
      score += 0.3;
    }
    // Check if the term is near the end of the heading (last 30% of text)
    // which suggests it's a modifier/result, not the main topic
    else if (termEnd > headingLen * 0.7) {
      score += 0.6;
    }
    // Term is at the start or middle of heading - primary topic
    else {
      score += 1.0;
    }
    pos = idx + 1;
  }
  return score;
}

interface SearchResult {
  id: string;
  title: string;
  snippet: string;
  score: number;
}

// Backward-compatible alias
export const searchKeyword = search;
// Backward-compatible: get a document by id
export function getDocument(id: string): Document | undefined {
  return documents.get(id);
}

function search(query: string): SearchResult[] {
  if (!query.trim()) return [];

  const term = query.trim().toLowerCase();
  const results: SearchResult[] = [];

  // Count docs containing the term
  let df = 0;
  const docScores: { id: string; rawScore: number; weightScore: number; docLen: number }[] = [];

  for (const [id, parsed] of parsedDocs) {
    const doc = documents.get(id);
    if (!doc) continue;

    // Count in each field
    const titleCount = countTerm(parsed.title, term) * 15; // Highest weight for title
    const h1Count = 0; // we already count title
    const h2Count = countHeadingTerm(parsed.h2Headings.join(" "), term) * 8;
    const h3Count = countHeadingTerm(parsed.h3Headings.join(" "), term) * 5;
    const bodyCount = countTerm(parsed.bodyText, term);

    const totalRawCount = countTerm(parsed.bodyText, term);
    const weightedCount = titleCount + h2Count + h3Count + bodyCount;

    if (totalRawCount > 0) {
      df++;
      const docLen = parsed.bodyText.length;
      docScores.push({ id, rawScore: weightedCount, weightScore: weightedCount, docLen });
    }
  }

  const totalDocs = parsedDocs.size || 1;
  const avgdl = Math.max(
    1,
    [...parsedDocs.values()].reduce((sum, p) => sum + p.bodyText.length, 0) / totalDocs,
  );

  const k1 = 1.2;
  const b = 0.75;

  // Compute BM25 scores
  const scored: { id: string; bm25: number }[] = [];
  for (const ds of docScores) {
    // IDF with smoothing
    const idf = Math.log(1 + (totalDocs - df + 0.5) / (df + 0.5));
    // We use weightedCount as TF for BM25
    const tf = ds.weightScore;
    const docLenNorm = 1 - b + b * (ds.docLen / avgdl);
    const bm25 = idf * ((tf * (k1 + 1)) / (tf + k1 * docLenNorm));
    scored.push({ id: ds.id, bm25 });
  }

  // Sort by BM25 score descending
  scored.sort((a, b) => b.bm25 - a.bm25);

  if (scored.length === 0) return [];

  const maxScore = scored[0].bm25;

  // Relative threshold: keep results with BM25 score >= 30% of max
  // For rare terms (df <= 3), use a stricter threshold to filter incidental matches
  // e.g. "OOM" appears in sop-007 as "内存泄漏导致OOM" (consequence, low relevance) vs sop-001 "单服务OOM崩溃" (primary topic)
  const threshold =
    df <= 3 ? 0.75 : 0.3;

  for (const s of scored) {
    if (s.bm25 / maxScore < threshold) continue;

    const doc = documents.get(s.id)!;
    const parsed = parsedDocs.get(s.id)!;

    // Generate snippet
    const content = parsed.bodyText;
    const idx = content.toLowerCase().indexOf(term);
    let snippet = "";
    if (idx >= 0) {
      const start = Math.max(0, idx - 60);
      const end = Math.min(content.length, idx + term.length + 120);
      let prefix = start > 0 ? "..." : "";
      let suffix = end < content.length ? "..." : "";
      snippet = prefix + content.slice(start, end) + suffix;
    } else {
      snippet = content.slice(0, 150) + (content.length > 150 ? "..." : "");
    }

    results.push({
      id: s.id,
      title: parsed.title,
      snippet,
      score: Math.round(s.bm25 * 10000) / 10000,
    });
  }

  return results;
}

let loaded = false;

function loadSopFile(filePath: string): void {
  const id = path.basename(filePath, ".html");
  const html = fs.readFileSync(filePath, "utf-8");
  indexDocument(id, html);
}

export function ensureLoaded(): void {
  if (loaded && documents.size > 0) return;
  loaded = true;
  documents.clear();
  parsedDocs.clear();

  if (!fs.existsSync(DATA_DIR)) return;
  const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith(".html"));
  for (const file of files.sort()) {
    loadSopFile(path.join(DATA_DIR, file));
  }
}

export function reloadDocuments(): void {
  loaded = false;
  ensureLoaded();
}