// One chat bubble. Assistant answers get an expandable "how I answered" section.
export default function Message({ message }) {
  const { role, text, toolCalls = [], sources = [] } = message;
  // cited passages first
  const ordered = [...sources].sort((a, b) => b.cited - a.cited);

  return (
    <article className={role}>
      <p>{text}</p>
      {role === 'assistant' && (
        <details>
          <summary>{toolCalls.length} tool calls, {sources.length} passages</summary>
          <ul>
            {toolCalls.map((call, i) => (
              <li key={i}><code>{call.name}({Object.values(call.args).join(', ')})</code>{call.error && ` refused: ${call.error}`}</li>
            ))}
          </ul>
          {ordered.map((s) => (
            <blockquote key={s.id} className={s.cited ? 'cited' : ''}>
              <strong>[{s.number}] {s.source}, {s.heading}</strong>
              <small>Similarity {s.score}{s.cited ? ', cited' : ', retrieved but not cited'}</small>
              <span>{s.text}</span>
            </blockquote>
          ))}
        </details>
      )}
    </article>
  );
}
