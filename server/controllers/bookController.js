import pool from '../config/db.js';

export const getBooks = async (req, res) => {
    const { query, genre } = req.query;
    try {
        let sql = 'SELECT * FROM books WHERE 1=1';
        const params = [];

        if (query) {
            params.push(`%${query}%`);
            sql += ` AND (title ILIKE $${params.length} OR author ILIKE $${params.length})`;
        }
        if (genre) {
            params.push(genre);
            sql += ` AND genre = $${params.length}`;
        }

        sql += ' ORDER BY created_at DESC';
        const result = await pool.query(sql, params);
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const getBookById = async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM books WHERE id = $1', [req.params.id]);
        if (result.rows.length === 0) return res.status(404).json({ message: 'Book not found' });
        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const addBook = async (req, res) => {
    const { title, author, genre, description, total_copies } = req.body;
    let cover_url = req.body.cover_url || null;

    if (req.file) {
        cover_url = `${process.env.API_URL || 'http://localhost:5000'}/uploads/${req.file.filename}`;
    }

    try {
        const result = await pool.query(
            'INSERT INTO books (title, author, genre, description, total_copies, available_copies, cover_url) VALUES ($1, $2, $3, $4, $5, $5, $6) RETURNING *',
            [title, author, genre, description, total_copies, cover_url]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const updateBook = async (req, res) => {
    const { title, author, genre, description, total_copies } = req.body;
    let cover_url = req.body.cover_url || null;

    if (req.file) {
        cover_url = `${process.env.API_URL || 'http://localhost:5000'}/uploads/${req.file.filename}`;
    }

    try {
        const result = await pool.query(
            'UPDATE books SET title=$1, author=$2, genre=$3, description=$4, total_copies=$5, cover_url=COALESCE($6, cover_url) WHERE id=$7 RETURNING *',
            [title, author, genre, description, total_copies, cover_url, req.params.id]
        );
        if (result.rows.length === 0) return res.status(404).json({ message: 'Book not found' });
        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const deleteBook = async (req, res) => {
    try {
        const result = await pool.query('DELETE FROM books WHERE id=$1 RETURNING id', [req.params.id]);
        if (result.rows.length === 0) return res.status(404).json({ message: 'Book not found' });
        res.json({ message: 'Book deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const getRecommendations = async (req, res) => {
    try {
        // Basic recommendation: get popular genres of the user, then suggest books
        // Using a simpler approach: get any available book not borrowed by user
        const result = await pool.query(
            `SELECT * FROM books 
       WHERE available_copies > 0 
       AND id NOT IN (SELECT book_id FROM borrow WHERE user_id = $1 AND status = 'borrowed') 
       ORDER BY RANDOM() LIMIT 4`,
            [req.user.id]
        );
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
