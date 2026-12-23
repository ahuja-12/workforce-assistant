// Try retrieval by hand: node scripts/search.js "how many sick days do I get?"
import { retrieve } from '../src/rag/retriever.js';

try {
  const results = await retrieve(process.argv.slice(2).join(' '));
  for (const r of results) {
    console.log(`\n${r.score}  ${r.source} > ${r.heading}`);
    console.log(r.text.split('\n')[1].slice(0, 110));
  }
} catch (error) {
  console.error('Search failed:', error.message);
  process.exit(1);
}
