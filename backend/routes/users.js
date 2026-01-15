const express = require('express');
const db = require('../config/db');

const router = express.Router();

// GET /users
router.get('/', async (req, res) => {
    try {
        const { rows } = await db.query(
            'SELECT id, email, password, name, firstName as "firstName", age, school FROM users'
        );
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /users
router.post('/', async (req, res) => {
    const { name, firstName, age, school, email, password } = req.body;
    const finalEmail = email || `user${Date.now()}@test.com`; // Fallback for TP simplicity
    const finalPassword = password || '1234';

    try {
        const { rows: result } = await db.query(
            'INSERT INTO users (name, firstName, age, school, email, password) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
            [name, firstName, age, school, finalEmail, finalPassword]
        );

        const newUser = {
            id: result[0].id,
            name,
            firstName,
            age,
            school,
            email: finalEmail,
            password: finalPassword
        };
        res.status(201).json(newUser);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// PUT /users/:id
router.put('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    
    // Build dynamic query can be complex, for now assuming all fields might be sent or simple update
    // But typical TP might send partial data.
    // For simplicity, let's fetch first or just update standard fields if provided.
    // But 'req.body' might not have all fields.
    // Let's assume we update specific fields if present.
    // Ideally, we construct the SET clause dynamically.
    
    // To keep it simple and safe for this task, let's just update all fields that are present in the table logic
    // But SQL UPDATE needs specific columns.
    // Let's check what fields are likely to be updated. The previous code did `{ ...users[index], ...req.body }`.
    // So any field in req.body was updated.
    
    try {
        // Fetch current user
        const { rows } = await db.query('SELECT * FROM users WHERE id = $1', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        const currentUser = rows[0];
        
        const updatedUser = { ...currentUser, ...req.body };
        
        await db.query(
            'UPDATE users SET name = $1, firstName = $2, age = $3, school = $4, email = $5, password = $6 WHERE id = $7',
            [updatedUser.name, updatedUser.firstName, updatedUser.age, updatedUser.school, updatedUser.email, updatedUser.password, id]
        );

        res.json(updatedUser);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE /users/:id
router.delete('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const result = await db.query('DELETE FROM users WHERE id = $1', [id]);
        if (result.rowCount > 0) {
            res.json({ message: 'User deleted' });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /users/search/:name
router.get('/search/:name', async (req, res) => {
    const name = req.params.name;
    try {
        const { rows } = await db.query(
            'SELECT id, email, password, name, firstName as "firstName", age, school FROM users WHERE name ILIKE $1',
            [`%${name}%`]
        );
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
