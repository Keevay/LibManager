const express = require('express');
const db = require('../config/db');

const router = express.Router();

// GET /books
router.get('/', async (req, res) => {
    try {
        const { rows } = await db.query('SELECT * FROM books');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /books
router.post('/', async (req, res) => {
    const { title, author, edition } = req.body;
    if (!title || !author) {
        return res.status(400).json({ message: 'Title and author are required' });
    }
    
    try {
        const { rows: result } = await db.query(
            'INSERT INTO books (title, author, edition) VALUES ($1, $2, $3) RETURNING id',
            [title, author, edition]
        );

        const newBook = {
            id: result[0].id,
            title,
            author,
            edition
        };
        res.status(201).json(newBook);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// PUT /books/:id
router.put('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    
    try {
        const { rows } = await db.query('SELECT * FROM books WHERE id = $1', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Book not found' });
        }
        const currentBook = rows[0];
        const updatedBook = { ...currentBook, ...req.body };
        
        await db.query(
            'UPDATE books SET title = $1, author = $2, edition = $3 WHERE id = $4',
            [updatedBook.title, updatedBook.author, updatedBook.edition, id]
        );
        res.json(updatedBook);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE /books/:id
router.delete('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const result = await db.query('DELETE FROM books WHERE id = $1', [id]);
        if (result.rowCount > 0) {
            res.json({ message: 'Book deleted' });
        } else {
            res.status(404).json({ message: 'Book not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
