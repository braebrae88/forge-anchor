import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import db from '../db.js';
import { chunkText } from '../utils/chunker.js';
import { getEmbeddings } from '../utils/embeddings.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const upload = multer({ dest: path.resolve(__dirname, '../uploads') });
const router = Router();

async function extractText(filePath, originalName) {
  const ext = path.extname(originalName).toLowerCase();
  if (ext === '.pdf') {
    const pdfParse = (await import('pdf-parse/lib/pdf-parse.js')).default;
    const buf = fs.readFileSync(filePath);
    const data = await pdfParse(buf);
    return { text: data.text, pages: data.numpages };
  } else if (ext === '.docx') {
    const mammoth = await import('mammoth');
    const result = await mammoth.extractRawText({ path: filePath });
    return { text: result.value, pages: 1 };
  } else {
    // plain text / md / etc
    return { text: fs.readFileSync(filePath, 'utf-8'), pages: 1 };
  }
}

// Upload document to collection
router.post('/collections/:id/documents', upload.single('file'), async (req, res) => {
  try {
    const collectionId = req.params.id;
    const collection = db.prepare('SELECT * FROM collections WHERE id = ?').get(collectionId);
    if (!collection) return res.status(404).json({ error: 'Collection not found' });
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const { text, pages } = await extractText(req.file.path, req.file.originalname);
    const chunks = chunkText(text);

    // Insert document
    const docResult = db.prepare(
      'INSERT INTO documents (collection_id, filename, original_name, file_size, page_count, chunk_count) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(collectionId, req.file.filename, req.file.originalname, req.file.size, pages, chunks.length);
    const docId = docResult.lastInsertRowid;

    // Generate embeddings in batches
    const batchSize = 100;
    const insertChunk = db.prepare(
      'INSERT INTO chunks (document_id, collection_id, text, embedding, page_number, chunk_index) VALUES (?, ?, ?, ?, ?, ?)'
    );

    for (let i = 0; i < chunks.length; i += batchSize) {
      const batch = chunks.slice(i, i + batchSize);
      const embeddings = await getEmbeddings(batch);
      const insertMany = db.transaction((items) => {
        for (let j = 0; j < items.length; j++) {
          insertChunk.run(docId, collectionId, items[j], JSON.stringify(embeddings[j]), 1, i + j);
        }
      });
      insertMany(batch);
    }

    const doc = db.prepare('SELECT * FROM documents WHERE id = ?').get(docId);
    res.status(201).json(doc);
  } catch (err) {
    console.error('Document upload error:', err);
    res.status(500).json({ error: err.message });
  }
});

// List documents in collection
router.get('/collections/:id/documents', (req, res) => {
  try {
    const docs = db.prepare('SELECT * FROM documents WHERE collection_id = ? ORDER BY created_at DESC').all(req.params.id);
    res.json(docs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete document
router.delete('/documents/:id', (req, res) => {
  try {
    const doc = db.prepare('SELECT * FROM documents WHERE id = ?').get(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Not found' });
    db.prepare('DELETE FROM chunks WHERE document_id = ?').run(doc.id);
    db.prepare('DELETE FROM documents WHERE id = ?').run(doc.id);
    // Try to delete file
    const filePath = path.resolve(__dirname, '../uploads', doc.filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
