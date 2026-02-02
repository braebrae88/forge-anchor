import { Router } from 'express';
import db from '../db.js';

const router = Router();

// Create collection
router.post('/', (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required' });
    const result = db.prepare('INSERT INTO collections (name, description) VALUES (?, ?)').run(name, description || null);
    const collection = db.prepare('SELECT * FROM collections WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(collection);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List collections with doc counts
router.get('/', (req, res) => {
  try {
    const collections = db.prepare(`
      SELECT c.*, COUNT(d.id) as document_count
      FROM collections c LEFT JOIN documents d ON c.id = d.collection_id
      GROUP BY c.id ORDER BY c.created_at DESC
    `).all();
    res.json(collections);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single collection
router.get('/:id', (req, res) => {
  try {
    const collection = db.prepare(`
      SELECT c.*, COUNT(d.id) as document_count
      FROM collections c LEFT JOIN documents d ON c.id = d.collection_id
      WHERE c.id = ? GROUP BY c.id
    `).get(req.params.id);
    if (!collection) return res.status(404).json({ error: 'Not found' });
    res.json(collection);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete collection (cascade)
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM chunks WHERE collection_id = ?').run(id);
    db.prepare('DELETE FROM documents WHERE collection_id = ?').run(id);
    db.prepare('DELETE FROM collections WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
