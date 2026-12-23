import { DONT_KNOW } from '../src/agent/prompt.js';

// Make "INR 6,000", curly quotes and special spaces comparable.
export const normalize = (text) =>
  text.normalize('NFKC').replace(/[\u2010-\u2015]/g, '-').replace(/’/g, "'").replace(/(\d),(?=\d{3})/g, '$1').toLowerCase();

export function score(test, result) {
  const answer = normalize(result.answer);
  const matches = test.mustMatch.every((pattern) => new RegExp(pattern, 'i').test(answer));
  let correct = matches;
  if (test.type === 'unanswerable') correct = answer.includes(normalize(DONT_KNOW));
  if (test.type === 'balance') correct = matches && result.toolCalls.some((c) => c.name === 'get_leave_balance' && !c.error);
  // null means "no source expected", so it is left out of the retrieval rate
  const retrieved = test.expectedSource ? result.sources.some((s) => s.source === test.expectedSource) : null;
  return { correct, retrieved };
}
