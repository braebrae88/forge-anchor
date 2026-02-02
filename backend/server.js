import dotenv from 'dotenv';
dotenv.config({ path: '../.env' });

import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDB } from './db.js';
import collectionsRouter from './routes/collections.js';
import documentsRouter from './routes/documents.js';
import queryRouter from './routes/query.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/collections', collectionsRouter);
app.use('/api', documentsRouter);
app.use('/api', queryRouter);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

initDB();

const PORT = process.env.PORT || 3460;
app.listen(PORT, () => console.log(`Anchor backend running on port ${PORT}`));
