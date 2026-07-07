import express from 'express';
import adminRoutes from './adminRoutes.js';
import authRoutes from './authRoutes.js';
import docsRoutes from './docsRoutes.js';
import postRoutes from './postRoutes.js';
import profileRoutes from './profileRoutes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/posts', postRoutes);
router.use('/profile', profileRoutes);
router.use('/admin', adminRoutes);
router.use('/docs', docsRoutes);

export default router;
