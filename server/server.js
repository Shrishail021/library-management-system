import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import pool from './config/db.js';

// Import Routes
import authRoutes from './routes/authRoutes.js';
import bookRoutes from './routes/bookRoutes.js';
import borrowRoutes from './routes/borrowRoutes.js';
import userRoutes from './routes/userRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());
import path from 'path';
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/borrow', borrowRoutes);
app.use('/api/users', userRoutes);

app.get('/', (req, res) => {
    res.send('Library Management System API is running...');
});

// Create tables if not exists using schema (Optional dev helper)
const initDb = async () => {
    try {
        // Only verify connection here, actual table creation should be manual on Neon
        await pool.query('SELECT NOW()');
        console.log('Database connection verified.');
    } catch (err) {
        console.error('Failed to connect to database', err);
    }
};

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    initDb();
});
