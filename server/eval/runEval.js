// Runs every question through the real agent. Run with: npm run eval
import fs from 'node:fs/promises';
import Groq from 'groq-sdk';
import { runAgent } from '../src/agent/agent.js';
import { MODEL } from '../src/config.js';
import { score } from './score.js';

const PAUSE_MS = 15000; // stay under free-tier rate limits
const groq = new Groq({ maxRetries: 6 });
const llm = (params) => groq.chat.completions.create(params);
const tests = JSON.parse(await fs.readFile(new URL('./questions.json', import.meta.url)));
const rows = [];

for (const test of tests) {
  try {
    const result = await runAgent({ message: test.question, employeeId: test.employee_id, llm });
    rows.push({ test, result, ...score(test, result) });
  } catch (error) {
    rows.push({ test, correct: false, retrieved: null, error: error.message });
  }
  const last = rows.at(-1);
  console.log(`${test.id}. ${last.error ? 'ERROR' : last.correct ? 'PASS' : 'FAIL'}  ${test.question}`);
  await new Promise((done) => setTimeout(done, PAUSE_MS));
}

const answered = rows.filter((r) => !r.error);
const withSource = answered.filter((r) => r.retrieved !== null);
const summary = [
  `Model: ${MODEL}, date: ${new Date().toISOString().slice(0, 10)}`,
  `Correct: ${answered.filter((r) => r.correct).length}/${answered.length}`,
  `Right source retrieved: ${withSource.filter((r) => r.retrieved).length}/${withSource.length}`,
  `Errors (not scored): ${rows.length - answered.length}`,
].join('\n');
const failures = rows
  .filter((r) => !r.correct || r.retrieved === false)
  .map((r) => `### ${r.test.id}. ${r.test.question}\n- Answer: ${r.error ?? r.result.answer}\n- Source retrieved: ${r.retrieved}\n- Tools: ${r.result?.toolCalls.map((c) => c.name).join(', ')}\n- My analysis: `);

await fs.writeFile(new URL('./results.md', import.meta.url), `${summary}\n\n## Failures\n\n${failures.join('\n\n') || 'None'}\n`);
console.log(`\n${summary}\nDetails in eval/results.md`);
