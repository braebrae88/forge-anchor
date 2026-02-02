import { Router } from 'express';
import OpenAI from 'openai';
import db from '../db.js';
import { getEmbedding, cosineSimilarity } from '../utils/embeddings.js';

const router = Router();

// Kimi K2.5 for generation (cheap: $0.60/M input, $3/M output, 256K context)
// Falls back to OpenAI gpt-4o-mini if OPENAI_API_KEY is set
const kimi = process.env.KIMI_API_KEY ? new OpenAI({
  apiKey: process.env.KIMI_API_KEY,
  baseURL: process.env.KIMI_BASE_URL || 'https://api.moonshot.ai/v1',
}) : null;
const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

router.post('/query', async (req, res) => {
  try {
    const { question, collection_id, model } = req.body;
    if (!question || !collection_id) return res.status(400).json({ error: 'question and collection_id required' });

    const questionEmbedding = await getEmbedding(question);
    const chunks = db.prepare('SELECT c.*, d.original_name FROM chunks c JOIN documents d ON c.document_id = d.id WHERE c.collection_id = ?').all(collection_id);

    if (!chunks.length) return res.json({ answer: 'No documents found in this collection.', citations: [] });

    // Score and rank
    const scored = chunks.map(chunk => ({
      ...chunk,
      score: cosineSimilarity(questionEmbedding, JSON.parse(chunk.embedding)),
    })).sort((a, b) => b.score - a.score).slice(0, 5);

    const context = scored.map((c, i) => `[${i + 1}] (${c.original_name}, chunk ${c.chunk_index})\n${c.text}`).join('\n\n');

    // Use Kimi K2.5 by default, fall back to OpenAI
    const useKimi = model !== 'openai' && kimi;
    const client = useKimi ? kimi : openai;
    const modelName = useKimi ? 'kimi-k2.5' : 'gpt-4o-mini';
    if (!client) return res.status(500).json({ error: 'No AI model configured. Set KIMI_API_KEY or OPENAI_API_KEY in .env' });

    const completion = await client.chat.completions.create({
      model: modelName,
      messages: [
        { role: 'system', content: 'You are FORGE Anchor, a healthcare document intelligence assistant. Answer questions based on the provided document excerpts. Always cite your sources using [1], [2], etc. Be precise, clinical, and professional. If the excerpts don\'t contain enough information, say so clearly.' },
        { role: 'user', content: `Document excerpts:\n${context}\n\nQuestion: ${question}` },
      ],
      temperature: 0.3,
      max_tokens: 2000,
    });

    res.json({
      answer: completion.choices[0].message.content,
      citations: scored.map(c => ({
        document: c.original_name,
        chunk_index: c.chunk_index,
        text: c.text.slice(0, 200),
        score: c.score,
      })),
    });
  } catch (err) {
    console.error('Query error:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
