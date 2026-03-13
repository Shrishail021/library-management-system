import express from 'express';
import { deleteStudent, getStudents } from '../controllers/userController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', verifyToken, requireAdmin, getStudents);
router.delete('/:id', verifyToken, requireAdmin, deleteStudent);

export default router;
