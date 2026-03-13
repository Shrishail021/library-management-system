import pool from '../config/db.js';

export const borrowBook = async (req, res) => {
    const { book_id } = req.body;
    const user_id = req.user.id;

    try {
        // Check if book is available
        const bookResult = await pool.query('SELECT available_copies FROM books WHERE id = $1', [book_id]);
        if (bookResult.rows.length === 0) return res.status(404).json({ message: 'Book not found' });
        if (bookResult.rows[0].available_copies <= 0) return res.status(400).json({ message: 'No copies available' });

        // Check if user already borrowed this book and hasn't returned it
        const borrowCheck = await pool.query(
            "SELECT * FROM borrow WHERE user_id = $1 AND book_id = $2 AND status = 'borrowed'",
            [user_id, book_id]
        );
        if (borrowCheck.rows.length > 0) return res.status(400).json({ message: 'You have already borrowed this book' });

        // Transaction
        await pool.query('BEGIN');

        // Create borrow record
        const borrowResult = await pool.query(
            'INSERT INTO borrow (user_id, book_id) VALUES ($1, $2) RETURNING *',
            [user_id, book_id]
        );

        // Decrement available copies
        await pool.query('UPDATE books SET available_copies = available_copies - 1 WHERE id = $1', [book_id]);

        await pool.query('COMMIT');
        res.status(201).json(borrowResult.rows[0]);
    } catch (error) {
        await pool.query('ROLLBACK');
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const returnBook = async (req, res) => {
    const borrow_id = req.params.id;

    try {
        const borrowResult = await pool.query("SELECT * FROM borrow WHERE id = $1 AND status = 'borrowed'", [borrow_id]);
        if (borrowResult.rows.length === 0) return res.status(404).json({ message: 'Active borrow record not found' });

        const record = borrowResult.rows[0];

        // Transaction
        await pool.query('BEGIN');

        // Update borrow record
        await pool.query(
            "UPDATE borrow SET status = 'returned', return_date = CURRENT_TIMESTAMP WHERE id = $1",
            [borrow_id]
        );

        // Increment available copies
        await pool.query('UPDATE books SET available_copies = available_copies + 1 WHERE id = $1', [record.book_id]);

        await pool.query('COMMIT');
        res.json({ message: 'Book returned successfully' });
    } catch (error) {
        await pool.query('ROLLBACK');
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const getMyBorrowHistory = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT borrow.*, books.title, books.author, books.cover_url 
       FROM borrow 
       JOIN books ON borrow.book_id = books.id 
       WHERE borrow.user_id = $1 
       ORDER BY borrow.borrow_date DESC`,
            [req.user.id]
        );
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const getAllBorrowRecords = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT borrow.*, users.name as user_name, users.email as user_email, books.title as book_title
       FROM borrow 
       JOIN users ON borrow.user_id = users.id
       JOIN books ON borrow.book_id = books.id
       ORDER BY borrow.borrow_date DESC`
        );
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
