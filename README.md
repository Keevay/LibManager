# Library Management System

A full-stack library management application built with React (Frontend) and Node.js/Express/PostgreSQL (Backend).

## Features
- **Books Management**: Add, update, delete, and view books.
- **User Management**: Manage library members (students, staff).
- **Loan System**: Track book loans, manage returns, and enforce loan limits (max 3 books, max 15 days).
- **Search**: Search functionality for books and users.

## Tech Stack
- **Frontend**: React, Vite, TailwindCSS
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **Key Libraries**: `pg` (PostgreSQL client), `dotenv`, `cors`, `express`.

## Prerequisites
- Node.js (v18+ recommended)
- PostgreSQL (v14+ recommended) running on default port `5432`.

## Setup Instructions

### 1. Database Setup
Ensure you have PostgreSQL installed and the `postgres` user available.
Create a `.env` file in the `backend` folder:
```
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=your_password  <-- Update this!
DB_NAME=libdb
DB_PORT=5432
```

Initialize the database (create tables and seed data):
```bash
cd backend
node scripts/init_db.js
```

### 2. Backend Setup
```bash
cd backend
npm install
npm start
```
The backend server runs on `http://localhost:3000`.

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The frontend runs on `http://localhost:5173`.

## Folder Structure
- `backend/`
  - `config/`: Database connection (`db.js`)
  - `data/`: SQL scripts (`init.sql`)
  - `routes/`: API endpoints (`auth`, `books`, `users`, `loans`)
  - `scripts/`: Utility scripts (`init_db.js`)
- `frontend/`
  - `src/`: React source code (components, pages)

## API Endpoints
- **Auth**: `POST /auth/login`, `POST /auth/signup`
- **Books**: `GET /books`, `POST /books`, `PUT /books/:id`, `DELETE /books/:id`
- **Users**: `GET /users`, `POST /users`, `PUT /users/:id`, `DELETE /users/:id`, `GET /users/search/:name`
- **Loans**: `GET /loans`, `POST /loans`, `DELETE /loans/:id`

## Kubernetes Deployment
The project is containerized and configured for Kubernetes.

### 1. Build Docker Images
```bash
docker build -t library-backend:latest ./backend
docker build -t library-frontend:latest ./frontend
```

### 2. Deploy to Cluster
```bash
kubectl apply -f k8s/
```

### 3. Access
- **Frontend**: [http://localhost:30002](http://localhost:30002)
- **Backend API**: [http://localhost:30003](http://localhost:30003)

