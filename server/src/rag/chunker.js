// Turns one markdown policy into small overlapping chunks.
export const MAX_CHARS = 450;     // about 100 tokens, well under MiniLM's 256 limit
export const OVERLAP_CHARS = 100; // repeated text between pieces of a split section

// Pack sentences into pieces of at most maxChars. Each new piece starts with
// the last few sentences of the previous one (the overlap).
// A single sentence longer than maxChars is kept whole.
export function splitText(text, maxChars = MAX_CHARS, overlap = OVERLAP_CHARS) {
  const sentences = text.split(/(?<=[.!?])\s+|\n+/).filter(Boolean);
  const pieces = [];
  let current = [];
  const size = (list) => list.join(' ').length;

  for (const sentence of sentences) {
    if (current.length && size([...current, sentence]) > maxChars) {
      pieces.push(current.join(' '));
      const tail = [];
      for (let i = current.length - 1; i >= 0; i--) {
        if (size([current[i], ...tail]) > overlap) break;
        tail.unshift(current[i]);
      }
      // drop the overlap if it would push the new piece over the limit
      current = size([...tail, sentence]) > maxChars ? [] : tail;
    }
    current.push(sentence);
  }
  if (current.length) pieces.push(current.join(' '));
  return pieces;
}

// Split by "## " headings first, so a chunk never mixes two topics.
export function chunkDocument(markdown, source) {
  const [intro, ...sections] = markdown.split(/^## /m);
  const title = intro.match(/^# (.+)$/m)?.[1].trim() ?? source;

  return sections.flatMap((section) => {
    const [heading, ...body] = section.split('\n');
    return splitText(body.join('\n').trim()).map((piece, i) => ({
      id: `${source}#${heading.trim()}#${i}`,
      source,
      heading: heading.trim(),
      // title and heading are embedded too, to give the piece context
      text: `${title} - ${heading.trim()}\n${piece}`,
    }));
  });
}
