import { Router } from 'express';
import { runAgent } from '../agent/agent.js';

export function createChatRouter({ llm, searchFn }) {
  const router = Router();

  router.post('/chat', async (req, res) => {
    const { message, employee_id: employeeId } = req.body ?? {};
    if (typeof message !== 'string' || !message.trim() || message.length > 1000) {
      return res.status(400).json({ error: 'message must be 1 to 1000 characters of text' });
    }
    if (employeeId && !/^E\d{3}$/.test(employeeId)) {
      return res.status(400).json({ error: 'employee_id must look like E001' });
    }
    try {
      res.json(await runAgent({ message: message.trim(), employeeId, llm, searchFn }));
    } catch (error) {
      console.error(error); // full detail stays in the server log
      if (error.status === 429) return res.status(429).json({ error: 'Rate limit reached. Try again shortly.' });
      res.status(500).json({ error: 'Could not answer the question.' });
    }
  });

  return router;
}
