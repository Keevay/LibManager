const express = require('express');
const db = require('../config/db');

const router = express.Router();
console.log('Loans route loaded');

// GET /loans
router.get('/', async (req, res) => {
    console.log('[Loans Router] GET / called');
    try {
        const { rows } = await db.query(
            'SELECT id, userId as "userId", userName as "userName", bookId as "bookId", bookTitle as "bookTitle", startDate as "startDate", endDate as "endDate" FROM loans'
        );
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /loans/:userId
router.get('/:userId', async (req, res) => {
    const userId = parseInt(req.params.userId);
    try {
        const { rows } = await db.query(
            'SELECT id, userId as "userId", userName as "userName", bookId as "bookId", bookTitle as "bookTitle", startDate as "startDate", endDate as "endDate" FROM loans WHERE userId = $1',
            [userId]
        );
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /loans
router.post('/', async (req, res) => {
    let { userId, bookId, startDate, endDate } = req.body;
    userId = parseInt(userId);
    bookId = parseInt(bookId);
    
    try {
        // Check constraints
        const { rows: userLoans } = await db.query('SELECT * FROM loans WHERE userId = $1', [userId]);
        if (userLoans.length >= 3) { 
            return res.status(400).json({ message: 'User already has maximum number of loans (3)' });
        }

        const start = new Date(startDate);
        const end = new Date(endDate);
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

        if (diffDays > 15) {
            return res.status(400).json({ message: 'Loan duration cannot exceed 15 days' });
        }

        // Verify book
        const { rows: books } = await db.query('SELECT * FROM books WHERE id = $1', [bookId]);
        if (books.length === 0) {
             return res.status(404).json({ message: 'Book not found' });
        }
        const book = books[0];

        // Verify user
        const { rows: users } = await db.query('SELECT * FROM users WHERE id = $1', [userId]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        const user = users[0];

        const userName = user.name + ' ' + user.firstName;

        const { rows: result } = await db.query(
            'INSERT INTO loans (userId, userName, bookId, bookTitle, startDate, endDate) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
            [userId, userName, bookId, book.title, startDate, endDate]
        );

        const newLoan = {
            id: result[0].id,
            userId,
            userName,
            bookId,
            bookTitle: book.title,
            startDate,
            endDate
        };
        res.status(201).json(newLoan);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE /loans/:id
router.delete('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const result = await db.query('DELETE FROM loans WHERE id = $1', [id]);
        if (result.rowCount > 0) {
            res.json({ message: 'Loan returned/deleted' });
        } else {
            res.status(404).json({ message: 'Loan not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
