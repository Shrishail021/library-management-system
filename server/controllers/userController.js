import pool from '../config/db.js';

export const getStudents = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, name, email, created_at, 
      (SELECT COUNT(*) FROM borrow WHERE user_id = users.id) as borrow_count 
      FROM users WHERE role = 'student' ORDER BY created_at DESC`
        );
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const deleteStudent = async (req, res) => {
    try {
        const result = await pool.query("DELETE FROM users WHERE id = $1 AND role = 'student' RETURNING id", [req.params.id]);
        if (result.rows.length === 0) return res.status(404).json({ message: 'Student not found' });
        res.json({ message: 'Student deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
