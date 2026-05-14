import { EmbeddingClient } from "coze-coding-dev-sdk";
import { ensureLoaded, getDocument } from "@/lib/search-engine";

interface SearchResult {
  id: string;
  title: string;
  snippet: string;
  score: number;
}

interface DocEmbedding {
  id: string;
  embedding: number[];
}

let docEmbeddings: DocEmbedding[] = [];

function cosineSimilarity(a: number[], b: number[]): number {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dotProduct / denom;
}

export async function loadEmbeddings() {
  ensureLoaded();

  const client = new EmbeddingClient();

  // Get all document IDs
  const ids = ["sop-001", "sop-002", "sop-003", "sop-004", "sop-005",
    "sop-006", "sop-007", "sop-008", "sop-009", "sop-010"];

  for (const id of ids) {
    const doc = getDocument(id);
    if (!doc) continue;

    // Use title + first part of content for embedding
    const text = `Title: ${doc.title}\nContent: ${doc.content.slice(0, 800)}`;

    try {
      const embedding = await client.embedText(text);
      docEmbeddings.push({ id, embedding });
    } catch {
      console.error(`Failed to embed document ${id}`);
    }
  }
}

export async function semanticSearch(
  query: string
): Promise<SearchResult[]> {
  ensureLoaded();

  const client = new EmbeddingClient();

  // Load embeddings if not loaded
  if (docEmbeddings.length === 0) {
    await loadEmbeddings();
  }

  // Generate query embedding
  let queryEmbedding: number[];
  try {
    queryEmbedding = await client.embedText(query);
  } catch {
    return [];
  }

  // Calculate similarity scores
  const scores = docEmbeddings.map((de) => ({
    id: de.id,
    score: cosineSimilarity(queryEmbedding, de.embedding),
  }));

  // Sort by score descending
  scores.sort((a, b) => b.score - a.score);

  // Build deduplicated results
  const seenIds = new Set<string>();
  const results: SearchResult[] = [];
  for (const { id, score } of scores) {
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const doc = getDocument(id);
    if (!doc) continue;

    const snippet = doc.content.slice(0, 200) + (doc.content.length > 200 ? "..." : "");
    results.push({ id, title: doc.title, snippet, score: Math.round(score * 100) / 100 });
  }

  return results;
}

// Export for use in agent
export { getDocument };