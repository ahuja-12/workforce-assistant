// Text -> 384 numbers, computed locally with all-MiniLM-L6-v2.
import { pipeline } from '@xenova/transformers';

let extractorPromise; // load the model once, then reuse it

export async function embed(text) {
  extractorPromise ??= pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
  const extractor = await extractorPromise;
  // mean pooling: average the token vectors; normalize: make the length 1
  const output = await extractor(text, { pooling: 'mean', normalize: true });
  return Array.from(output.data);
}
