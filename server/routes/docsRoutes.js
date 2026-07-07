import express from 'express';

const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    title: 'MERN Blog API',
    version: '1.0.0',
    endpoints: {
      auth: ['/api/auth/register', '/api/auth/login', '/api/auth/logout', '/api/auth/me'],
      posts: ['/api/posts', '/api/posts/:id', '/api/posts/:id/comments', '/api/posts/:id/like'],
      profile: ['/api/profile', '/api/profile/change-password'],
      admin: ['/api/admin/dashboard', '/api/admin/users', '/api/admin/blogs'],
    },
    notes: ['Use cookies for authentication', 'Upload images to /api/posts and /api/profile'],
  });
});

export default router;
