import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitText, chunkDocument } from '../src/rag/chunker.js';
import { cosineSimilarity, search } from '../src/rag/vectorStore.js';
import { getLeaveBalance } from '../src/agent/tools.js';
import { runAgent } from '../src/agent/agent.js';
import { score } from '../eval/score.js';

test('long text is split within the limit, with overlap', () => {
  const pieces = splitText('One one one. Two two two. Three three.', 26, 14);
  assert.ok(pieces.length > 1);
  assert.ok(pieces.every((p) => p.length <= 26));
  assert.ok(pieces[1].startsWith('Two two two.'));
});

test('chunks keep their source and heading', () => {
  const [chunk] = chunkDocument('# Title\n## Part\nText.', 'a.md');
  assert.deepEqual([chunk.source, chunk.heading, chunk.text], ['a.md', 'Part', 'Title - Part\nText.']);
});

test('cosine similarity', () => {
  assert.equal(cosineSimilarity([1, 0], [2, 0]), 1);
  assert.equal(cosineSimilarity([1, 0], [0, 1]), 0);
  assert.equal(cosineSimilarity([0, 0], [1, 1]), 0);
  assert.throws(() => cosineSimilarity([1], [1, 2]));
});

test('search returns the best match first', () => {
  const records = [{ id: 'a', embedding: [0, 1] }, { id: 'b', embedding: [1, 0] }];
  assert.equal(search(records, [1, 0], 1)[0].id, 'b');
});

test('employees see only their own balance', () => {
  assert.equal(getLeaveBalance('E001', 'E001').annual, 11.5);
  assert.ok(getLeaveBalance('E002', 'E001').error);
  assert.ok(getLeaveBalance('E001', undefined).error);
  assert.ok(getLeaveBalance('E999', 'E999').error);
});

test('asking about another employee never reaches the model', async () => {
  const llm = () => assert.fail('model was called');
  const result = await runAgent({ message: "E002's leave balance?", employeeId: 'E001', llm });
  assert.match(result.answer, /only view your own/);
});

test('scoring handles commas in numbers', () => {
  const result = score({ type: 'policy', mustMatch: ['6000'], expectedSource: 'travel.md' }, { answer: 'INR 6,000', toolCalls: [], sources: [] });
  assert.deepEqual(result, { correct: true, retrieved: false });
});
