// Load policies -> chunk -> embed -> save. Run with: npm run ingest
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chunkDocument } from '../src/rag/chunker.js';
import { saveStore } from '../src/rag/vectorStore.js';

const POLICY_DIR = fileURLToPath(new URL('../data/policies/', import.meta.url));
const STORE_PATH = fileURLToPath(new URL('../data/vectors.json', import.meta.url));

try {
  const { embed } = await import('../src/rag/embedder.js');
  const files = (await fs.readdir(POLICY_DIR)).filter((f) => f.endsWith('.md')).sort();
  const records = [];
  for (const file of files) {
    const chunks = chunkDocument(await fs.readFile(POLICY_DIR + file, 'utf8'), file);
    for (const chunk of chunks) records.push({ ...chunk, embedding: await embed(chunk.text) });
    console.log(`${file}: ${chunks.length} chunks`);
  }
  await saveStore(STORE_PATH, records);
  console.log(`Saved ${records.length} chunks from ${files.length} documents.`);
} catch (error) {
  console.error('Ingestion failed:', error.message);
  process.exit(1);
}
