export function chunkText(text, maxTokens = 500, overlap = 50) {
  const maxChars = maxTokens * 4;
  const overlapChars = overlap * 4;
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim());
  const chunks = [];
  let current = '';

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;

    if (current.length + trimmed.length + 1 > maxChars && current.length > 0) {
      chunks.push(current.trim());
      // overlap: take last overlapChars of current chunk
      const tail = current.slice(-overlapChars);
      current = tail + '\n\n' + trimmed;
    } else {
      current += (current ? '\n\n' : '') + trimmed;
    }
  }
  if (current.trim()) chunks.push(current.trim());

  // If no paragraphs produced chunks, split by character limit
  if (chunks.length === 0 && text.trim()) {
    for (let i = 0; i < text.length; i += maxChars - overlapChars) {
      chunks.push(text.slice(i, i + maxChars).trim());
    }
  }

  return chunks;
}
