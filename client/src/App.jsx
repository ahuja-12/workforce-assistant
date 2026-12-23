import { useEffect, useRef, useState } from 'react';
import { sendMessage } from './api.js';
import Message from './components/Message.jsx';

const EXAMPLES = ['How many sick days do I get?', 'What is my leave balance?', 'What is the hotel limit in metro cities?'];

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [employeeId, setEmployeeId] = useState('E001');
  const [loading, setLoading] = useState(false);
  const end = useRef(null);

  // keep the newest message in view
  useEffect(() => { end.current?.scrollIntoView(); }, [messages, loading]);

  async function ask(text) {
    const question = text.trim();
    if (!question || loading) return;
    setMessages((list) => [...list, { role: 'user', text: question }]);
    setInput('');
    setLoading(true);
    try {
      const data = await sendMessage(question, employeeId);
      setMessages((list) => [...list, { role: 'assistant', text: data.answer, ...data }]);
    } catch (error) {
      setMessages((list) => [...list, { role: 'error', text: error.message }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <header>
        <h1>Workforce Knowledge Assistant</h1>
        <label>
          Signed in as{' '}
          {/* demo stand-in for a login; changing user clears the chat */}
          <select value={employeeId} disabled={loading} onChange={(e) => { setEmployeeId(e.target.value); setMessages([]); }}>
            {['E001', 'E002', 'E003', 'E004', 'E005'].map((id) => <option key={id}>{id}</option>)}
          </select>
        </label>
      </header>

      <section aria-live="polite">
        {messages.length === 0 && (
          <div className="empty">
            <p>Ask about company policy or your leave.</p>
            {EXAMPLES.map((example) => <button key={example} onClick={() => ask(example)}>{example}</button>)}
          </div>
        )}
        {messages.map((message, i) => <Message key={i} message={message} />)}
        {loading && <p className="loading">Checking the policies…</p>}
        <div ref={end} />
      </section>

      <form onSubmit={(e) => { e.preventDefault(); ask(input); }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={1000} placeholder="Type your question" aria-label="Your question" />
        <button disabled={loading || !input.trim()}>Send</button>
      </form>
    </main>
  );
}
