-- Create tables if they don't exist
-- Note: In Postgres, SERIAL creates an auto-incrementing integer column

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    firstName VARCHAR(255),
    age INT,
    school VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS books (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    edition VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS loans (
    id SERIAL PRIMARY KEY,
    userId INT NOT NULL,
    userName VARCHAR(255),
    bookId INT NOT NULL,
    bookTitle VARCHAR(255),
    startDate DATE,
    endDate DATE,
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (bookId) REFERENCES books(id) ON DELETE CASCADE
);


INSERT INTO users (id, email, password, name, firstName, age, school) VALUES 
(1, 'admin@test.com', 'admin', 'Admin', 'User', 30, 'Staff'),
(2, 'student@test.com', 'user', 'Anass', 'Khazroun', 20, 'Engineering')
ON CONFLICT (id) DO NOTHING;

INSERT INTO books (id, title, author, edition) VALUES 
(1, 'The Great Gatsby', 'F. Scott Fitzgerald', '1925'),
(2, '1984', 'George Orwell', '1949'),
(3, 'React for Beginners', 'Jane Doe', '2024')
ON CONFLICT (id) DO NOTHING;

INSERT INTO loans (id, userId, bookId, bookTitle, startDate, endDate) VALUES 
(1, 2, 1, 'The Great Gatsby', '2024-01-01', '2026-01-25')
ON CONFLICT (id) DO NOTHING;

SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));
SELECT setval('books_id_seq', (SELECT MAX(id) FROM books));
SELECT setval('loans_id_seq', (SELECT MAX(id) FROM loans));
