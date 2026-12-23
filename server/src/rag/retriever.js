// Question in, the k most similar policy chunks out.
import { fileURLToPath } from 'node:url';
import { embed } from './embedder.js';
import { loadStore, search } from './vectorStore.js';

export const TOP_K = 4;
const STORE_PATH = fileURLToPath(new URL('../../data/vectors.json', import.meta.url));
let cachedRecords; // read the file once, not on every question

async function getRecords() {
  if (cachedRecords) return cachedRecords;
  try {
    cachedRecords = await loadStore(STORE_PATH);
  } catch (error) {
    if (error.code === 'ENOENT') throw new Error('No vector store found. Run "npm run ingest" first.');
    throw error;
  }
  return cachedRecords;
}

// records and embedFn can be passed in, so tests need no model or file.
export async function retrieve(query, { k = TOP_K, records, embedFn = embed } = {}) {
  if (!query?.trim()) throw new Error('Query must not be empty');
  const results = search(records ?? (await getRecords()), await embedFn(query), k);
  return results.map(({ id, source, heading, text, score }) => ({
    id, source, heading, text, score: Number(score.toFixed(3)),
  }));
}
