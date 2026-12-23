// All settings in one place. Values come from .env (loaded by "npm start").
export const PORT = process.env.PORT || 3001;
export const MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
export const MAX_ROUNDS = 5; // most model calls for one question
