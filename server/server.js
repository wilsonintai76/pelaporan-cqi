
import express from 'express';
import sqlite3 from 'sqlite3';
import cors from 'cors';
import bodyParser from 'body-parser';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));

// Database Setup
const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        db.run(`CREATE TABLE IF NOT EXISTS reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            course_code TEXT,
            session TEXT,
            data TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
    }
});

// Routes

// Get all reports (summary)
app.get('/api/reports', (req, res) => {
    const sql = 'SELECT id, course_code, session, created_at, updated_at FROM reports ORDER BY updated_at DESC';
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({
            message: 'success',
            data: rows
        });
    });
});

// Get single report
app.get('/api/reports/:id', (req, res) => {
    const sql = 'SELECT * FROM reports WHERE id = ?';
    const params = [req.params.id];
    db.get(sql, params, (err, row) => {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({
            message: 'success',
            data: row
        });
    });
});

// Create new report
app.post('/api/reports', (req, res) => {
    const { course_code, session, data } = req.body;
    const sql = 'INSERT INTO reports (course_code, session, data) VALUES (?,?,?)';
    const params = [course_code, session, JSON.stringify(data)];

    db.run(sql, params, function (err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({
            message: 'success',
            data: { id: this.lastID },
            id: this.lastID
        });
    });
});

// Update report
app.put('/api/reports/:id', (req, res) => {
    const { course_code, session, data } = req.body;
    const sql = `UPDATE reports SET 
                 course_code = COALESCE(?, course_code), 
                 session = COALESCE(?, session), 
                 data = COALESCE(?, data), 
                 updated_at = CURRENT_TIMESTAMP 
                 WHERE id = ?`;
    const params = [course_code, session, JSON.stringify(data), req.params.id];

    db.run(sql, params, function (err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({
            message: 'success',
            data: req.body,
            changes: this.changes
        });
    });
});

// Delete report
app.delete('/api/reports/:id', (req, res) => {
    db.run('DELETE FROM reports WHERE id = ?', req.params.id, function (err) {
        if (err) {
            res.status(400).json({ error: res.message });
            return;
        }
        res.json({ message: 'deleted', changes: this.changes });
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
