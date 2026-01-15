const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');
const booksRoutes = require('./routes/books');
const loansRoutes = require('./routes/loans');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

// Request logging middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// Routes
app.get('/test', (req, res) => res.send('Server is working'));

// Mount loans route FIRST for debugging
console.log('Mounting loans routes...');
app.use('/loans', (req, res, next) => {
    console.log(`[Loans Middleware] ${req.method} ${req.url}`);
    next();
}, loansRoutes);

app.use('/auth', authRoutes);
app.use('/users', usersRoutes);
app.use('/books', booksRoutes);

// Catch-all for debugging
app.use((req, res, next) => {
    console.log(`[404] Route not found: ${req.method} ${req.url}`);
    res.status(404).json({ message: `Route not found: ${req.url}` });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
