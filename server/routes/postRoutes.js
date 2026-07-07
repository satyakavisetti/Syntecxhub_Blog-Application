import express from 'express';
import { addComment, createPost, deleteComment, deletePost, getMyPosts, getPostById, getPosts, toggleLike, updateComment, updatePost } from '../controllers/postController.js';
import { uploadSingleImage } from '../middleware/uploadMiddleware.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/me', protect, getMyPosts);
router.get('/', getPosts);
router.get('/:id', getPostById);
router.post('/', protect, uploadSingleImage, createPost);
router.post('/:id/comments', protect, addComment);
router.put('/:id/comments/:commentId', protect, updateComment);
router.delete('/:id/comments/:commentId', protect, deleteComment);
router.post('/:id/like', protect, toggleLike);
router.put('/:id', protect, uploadSingleImage, updatePost);
router.delete('/:id', protect, deletePost);

export default router;
