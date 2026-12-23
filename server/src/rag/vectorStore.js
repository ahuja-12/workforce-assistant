// A tiny vector store: an array of records, saved as JSON.
import fs from 'node:fs/promises';

export function cosineSimilarity(a, b) {
  if (a.length !== b.length) throw new Error('Vector lengths differ');
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (!normA || !normB) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export async function saveStore(path, records) {
  await fs.writeFile(path, JSON.stringify(records));
}

export async function loadStore(path) {
  return JSON.parse(await fs.readFile(path, 'utf8'));
}

// Compare the query with every record and keep the k best.
export function search(records, queryEmbedding, k = 4) {
  return records
    .map(({ embedding, ...chunk }) => ({ ...chunk, score: cosineSimilarity(queryEmbedding, embedding) }))
    .sort((x, y) => y.score - x.score)
    .slice(0, k);
}
