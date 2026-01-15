const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../.env') });

const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
    // Database 'postgres' is default to connect to first to create other DBs
    database: 'postgres' 
};

async function initDb() {
    const client = new Client(dbConfig);
    try {
        await client.connect();
        console.log('Connected to PostgreSQL server');

        // Check if database exists
        const res = await client.query(`SELECT 1 FROM pg_database WHERE datname = '${process.env.DB_NAME}'`);
        
        if (res.rowCount === 0) {
            console.log(`Database ${process.env.DB_NAME} does not exist. Creating...`);
            await client.query(`CREATE DATABASE "${process.env.DB_NAME}"`);
            console.log(`Database ${process.env.DB_NAME} created.`);
        } else {
            console.log(`Database ${process.env.DB_NAME} already exists.`);
        }
        
        await client.end();

        // Connect to the actual database
        const dbClient = new Client({
            ...dbConfig,
            database: process.env.DB_NAME
        });

        await dbClient.connect();
        console.log(`Connected to database ${process.env.DB_NAME}`);

        const sql = fs.readFileSync(path.join(__dirname, '../data/init.sql'), 'utf8');
        console.log('Running initialization script...');
        await dbClient.query(sql);

        console.log('Database initialized successfully!');
        await dbClient.end();

    } catch (err) {
        console.error('Error initializing database:', err);
        process.exit(1);
    }
}

initDb();
