import express from 'express';
import { deleteAdminBlog, deleteAdminUser, getAdminBlogs, getAdminDashboard, getAdminUsers } from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

router.get('/dashboard', protect, adminOnly, getAdminDashboard);
router.get('/users', protect, adminOnly, getAdminUsers);
router.get('/blogs', protect, adminOnly, getAdminBlogs);
router.delete('/users/:id', protect, adminOnly, deleteAdminUser);
router.delete('/blogs/:id', protect, adminOnly, deleteAdminBlog);

export default router;
