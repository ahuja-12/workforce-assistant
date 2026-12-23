<img width="1912" height="956" alt="Screenshot 2026-12-23 235858" src="https://github.com/user-attachments/assets/80c4b8d4-8358-4762-aea9-821f67d87e13" />

# Workforce Knowledge Assistant

An HR assistant that answers from policy documents (RAG) and looks up leave balances with LLM tool calling. All data is synthetic.

## Architecture
- Ingestion: markdown policies -> chunks (by heading, max 450 characters, 100 overlap) -> local MiniLM embeddings -> JSON file.
- Question: React -> `POST /api/chat` -> agent loop (Groq, at most 5 rounds) -> `search_policies` / `get_leave_balance` -> answer with sources.
- Safety: the balance tool only returns the signed-in employee's data; unknown citation numbers are removed.

## Setup (Node 20+)
1. `cd server`, `npm install`, copy `.env.example` to `.env`, add `GROQ_API_KEY`.
2. `npm run ingest`, then `npm start`.
3. In a second terminal: `cd client`, `npm install`, `npm run dev`, open http://localhost:5173.

`npm test` runs unit tests. `npm run eval` runs 20 questions and writes `eval/results.md`.

## API
`POST /api/chat` with `{ "message": "...", "employee_id": "E001" }` returns `answer`, `toolCalls` and `sources`.

## Example questions
- How many sick days do I get?
- What is my annual leave balance?
- What is the hotel limit in a metro city?
- Can I bring my dog to the office? (not in the documents)

## Limitations
- No authentication: the API trusts the `employee_id` it is sent.
- The other-employee check only recognises IDs, not names, and can over-block.
- No conversation memory: each question is independent.
- Tool choice and wording vary between runs.
- Citation numbers are checked to exist, not to support the sentence.
- Keyword-based evaluation on 20 self-written questions is a smoke test, not proof of quality.
- Small synthetic data; brute-force search over a JSON file.
- `@xenova/transformers` dependencies have npm audit warnings; migrate to `@huggingface/transformers`.
