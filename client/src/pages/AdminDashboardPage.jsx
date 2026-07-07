import { useEffect, useMemo, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function AdminDashboardPage() {
  const { user, loading } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [categoryStats, setCategoryStats] = useState([]);
  const [search, setSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [loadingData, setLoadingData] = useState(true);

  const fetchDashboard = async () => {
    try {
      setLoadingData(true);
      const [dashboardRes, usersRes, blogsRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/users', { params: { search: userSearch } }),
        api.get('/admin/blogs', { params: { search } }),
      ]);

      setStats(dashboardRes.data.stats);
      setUsers(usersRes.data.users || []);
      setBlogs(blogsRes.data.blogs || []);
      setCategoryStats(dashboardRes.data.postsByCategory || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to load admin dashboard');
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchDashboard();
    }
  }, [user, search, userSearch]);

  const chartData = useMemo(() => {
    if (!categoryStats.length) return [];
    const maxValue = Math.max(...categoryStats.map((item) => item.count));
    return categoryStats.map((item) => ({
      label: item._id || 'Uncategorized',
      value: item.count,
      width: maxValue ? Math.max((item.count / maxValue) * 100, 12) : 0,
    }));
  }, [categoryStats]);

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user and their posts?')) return;

    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('User deleted');
      fetchDashboard();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to delete user');
    }
  };

  const handleDeleteBlog = async (id) => {
    if (!window.confirm('Delete this blog permanently?')) return;

    try {
      await api.delete(`/admin/blogs/${id}`);
      toast.success('Blog deleted');
      fetchDashboard();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to delete blog');
    }
  };

  if (loading) {
    return <div className="py-12 text-center">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Admin Panel</p>
            <h1 className="text-3xl font-semibold">Dashboard Overview</h1>
          </div>
          <Link to="/" className="rounded-lg border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50 dark:border-slate-700 dark:hover:bg-slate-800">
            Back to site
          </Link>
        </div>
      </div>

      {loadingData ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">Loading dashboard...</div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { label: 'Total Users', value: stats?.users ?? 0, accent: 'from-sky-500 to-cyan-500' },
              { label: 'Total Blogs', value: stats?.blogs ?? 0, accent: 'from-emerald-500 to-green-500' },
              { label: 'Admins', value: stats?.admins ?? 0, accent: 'from-violet-500 to-fuchsia-500' },
            ].map((card) => (
              <div key={card.label} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className={`h-2 w-full rounded-full bg-gradient-to-r ${card.accent}`} />
                <p className="mt-4 text-sm text-gray-500 dark:text-slate-400">{card.label}</p>
                <p className="text-3xl font-semibold">{card.value}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-semibold">Blog Categories</h2>
              </div>
              <div className="space-y-3">
                {chartData.length ? (
                  chartData.map((item) => (
                    <div key={item.label}>
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span>{item.label}</span>
                        <span className="font-semibold">{item.value}</span>
                      </div>
                      <div className="h-2 rounded-full bg-gray-100 dark:bg-slate-800">
                        <div className="h-2 rounded-full bg-slate-900 dark:bg-slate-100" style={{ width: `${item.width}%` }} />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 dark:text-slate-400">No data yet.</p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-4 text-xl font-semibold">Recent Activity</h2>
              <div className="space-y-3">
                {users.slice(0, 3).map((userItem) => (
                  <div key={userItem._id} className="rounded-lg border border-gray-200 p-3 dark:border-slate-800">
                    <p className="font-medium">{userItem.name}</p>
                    <p className="text-sm text-gray-500 dark:text-slate-400">{userItem.email}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold">Manage Users</h2>
                <input
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search users"
                  className="w-full max-w-xs rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div className="space-y-3">
                {users.map((userItem) => (
                  <div key={userItem._id} className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4 dark:border-slate-800 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="font-semibold">{userItem.name}</p>
                      <p className="text-sm text-gray-500 dark:text-slate-400">{userItem.email}</p>
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{userItem.role}</p>
                    </div>
                    <button onClick={() => handleDeleteUser(userItem._id)} className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-950/50">
                      Delete User
                    </button>
                  </div>
                ))}
                {!users.length && <p className="text-sm text-gray-500 dark:text-slate-400">No users found.</p>}
              </div>
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold">Manage Blogs</h2>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search blogs"
                  className="w-full max-w-xs rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div className="space-y-3">
                {blogs.map((blog) => (
                  <div key={blog._id} className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4 dark:border-slate-800 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="font-semibold">{blog.title}</p>
                      <p className="text-sm text-gray-500 dark:text-slate-400">{blog.author?.name || 'Unknown author'}</p>
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{blog.category}</p>
                    </div>
                    <button onClick={() => handleDeleteBlog(blog._id)} className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-950/50">
                      Delete Blog
                    </button>
                  </div>
                ))}
                {!blogs.length && <p className="text-sm text-gray-500 dark:text-slate-400">No blogs found.</p>}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}

export default AdminDashboardPage;
