import express from 'express';
import { addBook, deleteBook, getBookById, getBooks, getRecommendations, updateBook } from '../controllers/bookController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { requireAdmin, requireStudent } from '../middleware/roleMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', getBooks);
router.get('/recommendations', verifyToken, requireStudent, getRecommendations);
router.get('/:id', getBookById);
router.post('/', verifyToken, requireAdmin, upload.single('cover_image'), addBook);
router.put('/:id', verifyToken, requireAdmin, upload.single('cover_image'), updateBook);
router.delete('/:id', verifyToken, requireAdmin, deleteBook);

export default router;
