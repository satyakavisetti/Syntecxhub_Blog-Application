import Post from '../models/Post.js';
import User from '../models/User.js';

// Admin-only dashboard and management controllers.
export const getAdminDashboard = async (req, res, next) => {
  try {
    const [userCount, blogCount, recentBlogs, recentUsers] = await Promise.all([
      User.countDocuments(),
      Post.countDocuments(),
      Post.find().sort({ createdAt: -1 }).limit(5).populate('author', 'name email').lean(),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email role createdAt').lean(),
    ]);

    const postsByCategory = await Post.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const stats = {
      users: userCount,
      blogs: blogCount,
      admins: await User.countDocuments({ role: 'admin' }),
      publishedBlogs: blogCount,
    };

    res.status(200).json({
      success: true,
      stats,
      recentBlogs,
      recentUsers,
      postsByCategory,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminUsers = async (req, res, next) => {
  try {
    const { search = '' } = req.query;
    const query = search
      ? {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
          ],
        }
      : {};

    const users = await User.find(query).select('-password').sort({ createdAt: -1 }).lean();

    res.status(200).json({ success: true, users });
  } catch (error) {
    next(error);
  }
};

export const getAdminBlogs = async (req, res, next) => {
  try {
    const { search = '' } = req.query;
    const query = search
      ? {
          $or: [
            { title: { $regex: search, $options: 'i' } },
            { category: { $regex: search, $options: 'i' } },
          ],
        }
      : {};

    const blogs = await Post.find(query).populate('author', 'name email').sort({ createdAt: -1 }).lean();

    res.status(200).json({ success: true, blogs });
  } catch (error) {
    next(error);
  }
};

export const deleteAdminUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own account.' });
    }

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    await Post.deleteMany({ author: id });

    res.status(200).json({ success: true, message: 'User deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

export const deleteAdminBlog = async (req, res, next) => {
  try {
    const { id } = req.params;
    const blog = await Post.findByIdAndDelete(id);

    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found.' });
    }

    res.status(200).json({ success: true, message: 'Blog deleted successfully.' });
  } catch (error) {
    next(error);
  }
};
