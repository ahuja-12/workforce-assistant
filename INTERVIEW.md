# Interview questions

1. **What is RAG and why use it?** Retrieve relevant text and give it to the LLM with the question. Policies can change without retraining, and answers can cite them.
2. **Why this chunking?** Headings keep one topic per chunk. 450 characters stays under MiniLM's 256-token limit; 100 overlap protects context at splits. Only long sections split.
3. **What is an embedding?** A vector (384 numbers here) where similar meanings sit close together.
4. **Why cosine similarity?** It compares direction. With unit-length vectors it equals the dot product.
5. **How does tool calling work?** The model returns a tool name and JSON arguments. My server runs it and sends the result back. The model executes nothing.
6. **How do you reduce hallucination?** Prompt rules, sources shown to the user and unanswerable test questions. It reduces the risk but does not remove it.
7. **Why no similarity threshold?** An answerable question scored 0.33 and an unanswerable one 0.29. Too close to pick a reliable cutoff from a few samples.
8. **What failed?** A tool result cited as a source, a refusal answered as "I don't know", and the balance tool skipped on one run. I added prompt rules and code checks.
9. **How is data protected?** The tool compares the requested ID with the request's ID. Real use needs a login token.
10. **How would you improve it?** Authentication, chat history, hybrid keyword plus vector search, reranking, a vector database at scale, a larger evaluation set.
