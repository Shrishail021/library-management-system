import express from 'express';
import { borrowBook, getAllBorrowRecords, getMyBorrowHistory, returnBook } from '../controllers/borrowController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { requireAdmin, requireStudent } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.post('/', verifyToken, requireStudent, borrowBook);
router.put('/:id/return', verifyToken, requireStudent, returnBook);
router.get('/my', verifyToken, requireStudent, getMyBorrowHistory);
router.get('/all', verifyToken, requireAdmin, getAllBorrowRecords);

export default router;
