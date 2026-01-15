const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const router = express.Router();
const SECRET_KEY = 'secret_key'; // In real app, use environment variable

// POST /auth/login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const { rows } = await db.query('SELECT * FROM users WHERE email = $1 AND password = $2', [email, password]);
        const user = rows[0];

        if (user) {
            const token = jwt.sign({ id: user.id, email: user.email, role: 'user' }, SECRET_KEY, { expiresIn: '1h' });
            res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
        } else {
            res.status(401).json({ message: 'Invalid credentials' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /auth/signup
router.post('/signup', async (req, res) => {
    const { email, password, name, firstName, age, school } = req.body;
    try {
        const { rows: existing } = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const { rows: result } = await db.query(
            'INSERT INTO users (email, password, name, firstName, age, school) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
            [email, password, name, firstName, age, school]
        );

        const newUser = {
            id: result[0].id,
            email,
            password,
            name,
            firstName,
            age,
            school
        };
        res.status(201).json({ message: 'User created', user: newUser });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
