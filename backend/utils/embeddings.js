// Local TF-IDF embeddings — zero API cost, works offline
// Good enough for MVP; swap to OpenAI text-embedding-3-small for production

const VOCAB_SIZE = 2048; // Hash-based vocabulary

function tokenize(text) {
  return text.toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(t => t.length > 1 && t.length < 30);
}

function hashToken(token) {
  let hash = 0;
  for (let i = 0; i < token.length; i++) {
    hash = ((hash << 5) - hash + token.charCodeAt(i)) | 0;
  }
  return ((hash % VOCAB_SIZE) + VOCAB_SIZE) % VOCAB_SIZE;
}

export async function getEmbedding(text) {
  const tokens = tokenize(text);
  const vec = new Float64Array(VOCAB_SIZE);
  const tf = {};
  
  for (const t of tokens) {
    tf[t] = (tf[t] || 0) + 1;
  }
  
  for (const [token, count] of Object.entries(tf)) {
    const idx = hashToken(token);
    vec[idx] += count / tokens.length; // TF normalization
  }
  
  // L2 normalize
  let mag = 0;
  for (let i = 0; i < vec.length; i++) mag += vec[i] * vec[i];
  mag = Math.sqrt(mag);
  if (mag > 0) for (let i = 0; i < vec.length; i++) vec[i] /= mag;
  
  return Array.from(vec);
}

export async function getEmbeddings(texts) {
  return Promise.all(texts.map(t => getEmbedding(t)));
}

export function cosineSimilarity(a, b) {
  let dot = 0, magA = 0, magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}
