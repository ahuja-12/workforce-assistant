import express from 'express';
import Groq from 'groq-sdk';
import { PORT, MODEL } from './config.js';
import { createChatRouter } from './routes/chat.js';

if (!process.env.GROQ_API_KEY) {
  console.error('GROQ_API_KEY is missing. Add it to server/.env');
  process.exit(1);
}
const groq = new Groq();
const app = express();
app.use(express.json());
app.use('/api', createChatRouter({ llm: (params) => groq.chat.completions.create(params) }));
app.listen(PORT, () => console.log(`API on http://localhost:${PORT} using ${MODEL}`));
