import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import pkg from 'pg';

dotenv.config();

const { Pool } = pkg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend from ./public
app.use(express.static(path.join(__dirname, 'public')));

// Database connection
const connectionString = process.env.DATABASE_URL || '';

const pool = new Pool({
  connectionString,
  ssl: process.env.PGSSL === 'true' || /railway|render|heroku/i.test(connectionString)
    ? { rejectUnauthorized: false }
    : false,
});

async function ensureTableExists() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS people (
      id SERIAL PRIMARY KEY,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);
}

app.post('/api/people', async (req, res) => {
  const { firstName, lastName } = req.body || {};
  if (!firstName || !lastName) {
    return res.status(400).json({ error: 'firstName and lastName are required' });
  }
  try {
    await ensureTableExists();
    const result = await pool.query(
      'INSERT INTO people (first_name, last_name) VALUES ($1, $2) RETURNING id, first_name, last_name, created_at',
      [firstName, lastName]
    );
    return res.status(201).json({ person: result.rows[0] });
  } catch (err) {
    console.error('Error inserting person', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.get('/api/people', async (_req, res) => {
  try {
    await ensureTableExists();
    const result = await pool.query('SELECT id, first_name, last_name, created_at FROM people ORDER BY created_at DESC LIMIT 100');
    return res.json({ people: result.rows });
  } catch (err) {
    console.error('Error fetching people', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Fallback to index.html for root
app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public/index.html'));
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});

