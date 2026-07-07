import { protect } from '../middleware/authMiddleware.js';

export const getProfile = async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
};
