# FORGE Anchor — AI Literacy Deployment Kit

Hospital policy & document intelligence platform. Upload documents, query them in natural language, get cited answers.

## Architecture
- **Backend:** Node.js/Express API + RAG pipeline
- **Frontend:** React/Vite/Tailwind chat + upload UI  
- **Inference:** OpenAI embeddings + Kimi K2.5 (256K context) for generation
- **Storage:** SQLite (metadata) + local vector store (embeddings)
- **Auth:** Multi-tenant, org-based isolation

## Use Cases
- Policy manual query (administrators)
- Clinical protocol simplification (clinicians)
- Technical doc troubleshooting (IT)
- Payer manual code lookup (billers)
- Executive policy summaries (leadership)
