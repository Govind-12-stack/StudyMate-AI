# AI and RAG services

- `ai/gemini.js`: server-side Gemini client.
- `ai/planner.js`: asks Gemini for JSON and validates the response with Zod.
- `rag/ragService.js`: extracts PDF/text content, chunks it, embeds with Google embeddings, stores in Chroma and retrieves relevant chunks.

RAG must be tested with the exact Chroma version and embedding provider you configure. Uploaded material is scoped by metadata and user ID; review Chroma metadata filtering behavior when changing versions. Do not ingest copyrighted or untrusted material without permission.
