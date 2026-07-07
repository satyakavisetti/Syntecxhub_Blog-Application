import express from 'express';
import { changePassword, getMe, login, logout, register, updateProfile } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadSingleImage } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, uploadSingleImage, updateProfile);
router.put('/change-password', protect, changePassword);
router.post('/logout', logout);

export default router;
