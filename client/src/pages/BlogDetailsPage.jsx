import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { getReadingTime } from '../utils/blogUtils';

function BlogDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [blog, setBlog] = useState(null);
  const [relatedBlogs, setRelatedBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [likeLoading, setLikeLoading] = useState(false);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/posts/${id}`);
        setBlog(response.data.post);

        const allBlogsResponse = await api.get('/posts');
        const filtered = (allBlogsResponse.data.posts || []).filter((item) => item._id !== id).slice(0, 3);
        setRelatedBlogs(filtered);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id]);

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await api.delete(`/posts/${id}`);
      toast.success('Blog deleted successfully');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete blog');
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const refreshBlog = async () => {
    const response = await api.get(`/posts/${id}`);
    setBlog(response.data.post);
  };

  const handleAddComment = async (event) => {
    event.preventDefault();
    if (!commentText.trim()) return;

    try {
      setCommentLoading(true);
      await api.post(`/posts/${id}/comments`, { text: commentText });
      setCommentText('');
      await refreshBlog();
      toast.success('Comment added successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add comment');
    } finally {
      setCommentLoading(false);
    }
  };

  const handleEditComment = async (commentId) => {
    if (!editingText.trim()) return;

    try {
      setCommentLoading(true);
      await api.put(`/posts/${id}/comments/${commentId}`, { text: editingText });
      setEditingCommentId(null);
      setEditingText('');
      await refreshBlog();
      toast.success('Comment updated successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update comment');
    } finally {
      setCommentLoading(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      setCommentLoading(true);
      await api.delete(`/posts/${id}/comments/${commentId}`);
      await refreshBlog();
      toast.success('Comment deleted successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete comment');
    } finally {
      setCommentLoading(false);
    }
  };

  const handleToggleLike = async () => {
    if (!user) {
      toast.error('Please sign in to like this blog');
      return;
    }

    try {
      setLikeLoading(true);
      const response = await api.post(`/posts/${id}/like`);
      setBlog(response.data.post);
      toast.success(response.data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update like');
    } finally {
      setLikeLoading(false);
    }
  };

  if (loading) {
    return <div className="rounded-2xl bg-white p-8 text-center text-gray-500 shadow-sm">Loading blog...</div>;
  }

  if (!blog) {
    return <div className="rounded-2xl bg-white p-8 text-center text-gray-500 shadow-sm">Blog not found.</div>;
  }

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl bg-white shadow-sm">
        <div className="h-72 bg-gradient-to-br from-slate-200 to-slate-100">
          {blog.image ? (
            <img src={blog.image} alt={blog.title} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-sm font-medium uppercase tracking-[0.25em] text-slate-500">
              Featured Article
            </div>
          )}
        </div>

        <div className="p-8 sm:p-10">
          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
            <span className="rounded-full bg-slate-100 px-3 py-1 font-medium uppercase tracking-wide text-slate-600">
              {blog.category || 'General'}
            </span>
            <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
            <span>{getReadingTime(blog.content || '')}</span>
          </div>

          <h1 className="mt-5 text-3xl font-semibold sm:text-4xl">{blog.title}</h1>
          <p className="mt-4 text-lg text-gray-600">{blog.description}</p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                {blog.author?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div>
                <p className="font-semibold">{blog.author?.name || 'Unknown Author'}</p>
                <p className="text-sm text-gray-500">{blog.author?.email || 'Author'}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button className="rounded-full border border-gray-300 px-4 py-2 text-sm">Share</button>
              <button
                onClick={handleToggleLike}
                disabled={likeLoading}
                className={`rounded-full border px-4 py-2 text-sm transition ${
                  user && blog.likes?.some((like) => like?.toString() === user._id)
                    ? 'border-rose-300 bg-rose-50 text-rose-600'
                    : 'border-gray-300 text-gray-700'
                } disabled:cursor-not-allowed disabled:opacity-70`}
              >
                {user && blog.likes?.some((like) => like?.toString() === user._id) ? 'Unlike' : 'Like'} {blog.likes?.length || 0}
              </button>
              {user && blog.author?._id && user._id === blog.author._id && (
                <button
                  onClick={() => setShowDeleteModal(true)}
                  className="rounded-full border border-red-300 px-4 py-2 text-sm text-red-600 transition hover:bg-red-50"
                >
                  Delete
                </button>
              )}
            </div>
          </div>

          <div className="prose prose-slate mt-8 max-w-none" dangerouslySetInnerHTML={{ __html: blog.content }} />
        </div>
      </section>

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-xl font-semibold">Delete blog?</h3>
            <p className="mt-2 text-sm text-gray-600">
              This action cannot be undone. The blog will be removed permanently.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-70"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      <section className="grid gap-6 lg:grid-cols-[1fr_0.75fr]">
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold">Comments</h2>
          <p className="mt-1 text-sm text-gray-500">{blog.comments?.length || 0} comments so far.</p>

          {user ? (
            <form onSubmit={handleAddComment} className="mt-4 space-y-3">
              <textarea
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                rows="3"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm"
                placeholder="Write a comment..."
              />
              <button disabled={commentLoading} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-70">
                {commentLoading ? 'Posting...' : 'Post Comment'}
              </button>
            </form>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-4 text-sm text-gray-600">
              Sign in to join the conversation.
            </div>
          )}

          <div className="mt-6 space-y-4">
            {(blog.comments || []).map((comment) => (
              <div key={comment._id} className="rounded-2xl border border-gray-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                      {comment.user?.avatar ? (
                        <img src={comment.user.avatar} alt={comment.user?.name || 'User'} className="h-full w-full rounded-full object-cover" />
                      ) : (
                        (comment.user?.name || 'U').charAt(0).toUpperCase()
                      )}
                    </div>
                    <div>
                      <p className="font-semibold">{comment.user?.name || 'User'}</p>
                      <p className="text-xs text-gray-500">{new Date(comment.createdAt).toLocaleString()}</p>
                    </div>
                  </div>

                  {user && comment.user?._id && user._id === comment.user._id && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingCommentId(comment._id);
                          setEditingText(comment.text);
                        }}
                        className="text-sm text-slate-600"
                      >
                        Edit
                      </button>
                      <button onClick={() => handleDeleteComment(comment._id)} className="text-sm text-red-600">
                        Delete
                      </button>
                    </div>
                  )}
                </div>

                {editingCommentId === comment._id ? (
                  <div className="mt-3 space-y-2">
                    <textarea
                      rows="3"
                      value={editingText}
                      onChange={(event) => setEditingText(event.target.value)}
                      className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
                    />
                    <div className="flex gap-2">
                      <button onClick={() => handleEditComment(comment._id)} className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white">
                        Save
                      </button>
                      <button onClick={() => { setEditingCommentId(null); setEditingText(''); }} className="rounded-lg border border-gray-300 px-3 py-2 text-sm">
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-gray-700">{comment.text}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold">Related Blogs</h2>
          <div className="mt-4 space-y-3">
            {relatedBlogs.map((item) => (
              <Link key={item._id} to={`/blog/${item._id}`} className="block rounded-2xl border border-gray-200 p-3 transition hover:bg-gray-50">
                <p className="font-semibold">{item.title}</p>
                <p className="mt-1 text-sm text-gray-500">{item.category || 'General'}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default BlogDetailsPage;
