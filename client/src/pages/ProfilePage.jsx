import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function ProfilePage() {
  const { user, login } = useAuth();
  const [profile, setProfile] = useState(user);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [profileForm, setProfileForm] = useState({ name: '', email: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        const [profileResponse, postsResponse] = await Promise.all([api.get('/auth/me'), api.get('/posts/me')]);
        setProfile(profileResponse.data.user);
        setProfileForm({ name: profileResponse.data.user?.name || '', email: profileResponse.data.user?.email || '' });
        setBlogs(postsResponse.data.posts || []);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview(profile?.avatar || '');
      return undefined;
    }

    const objectUrl = URL.createObjectURL(avatarFile);
    setAvatarPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [avatarFile, profile?.avatar]);

  const handleProfileSubmit = async (event) => {
    event.preventDefault();

    try {
      setProfileLoading(true);
      const formData = new FormData();
      formData.append('name', profileForm.name);
      formData.append('email', profileForm.email);

      if (avatarFile) {
        formData.append('image', avatarFile);
      }

      const response = await api.put('/auth/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      login(response.data.user);
      setProfile(response.data.user);
      setAvatarFile(null);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      setPasswordLoading(true);
      await api.put('/auth/change-password', passwordForm);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password updated successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update password');
    } finally {
      setPasswordLoading(false);
    }
  };

  if (loading) {
    return <div className="rounded-3xl bg-white p-8 text-center text-gray-600 shadow-sm">Loading profile...</div>;
  }

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 text-white shadow-sm">
        <div className="flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 border-white/70 bg-white/10 text-xl font-semibold">
              {avatarPreview || profile?.avatar ? (
                <img src={avatarPreview || profile?.avatar} alt={profile?.name || 'Profile'} className="h-full w-full object-cover" />
              ) : (
                (profile?.name || 'U').charAt(0).toUpperCase()
              )}
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-300">Account profile</p>
              <h1 className="text-2xl font-semibold">{profile?.name || 'Your Profile'}</h1>
              <p className="text-sm text-slate-300">{profile?.email || 'Your email'}</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur">
              <p className="text-sm text-slate-300">Total blogs</p>
              <p className="text-2xl font-semibold">{blogs.length}</p>
            </div>
            <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur">
              <p className="text-sm text-slate-300">Member since</p>
              <p className="text-lg font-semibold">{profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'Recently joined'}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold">Edit profile</h2>
          <p className="mt-2 text-sm text-gray-600">Update your personal details and avatar.</p>

          <form className="mt-6 space-y-4" onSubmit={handleProfileSubmit}>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Name</label>
              <input
                value={profileForm.name}
                onChange={(event) => setProfileForm((prev) => ({ ...prev, name: event.target.value }))}
                className="w-full rounded-lg border border-gray-300 px-4 py-3"
                placeholder="Your full name"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Email</label>
              <input
                type="email"
                value={profileForm.email}
                onChange={(event) => setProfileForm((prev) => ({ ...prev, email: event.target.value }))}
                className="w-full rounded-lg border border-gray-300 px-4 py-3"
                placeholder="Your email"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Avatar</label>
              <input
                type="file"
                accept="image/*"
                onChange={(event) => setAvatarFile(event.target.files?.[0] || null)}
                className="w-full rounded-lg border border-gray-300 px-4 py-3"
              />
            </div>

            <button disabled={profileLoading} className="rounded-lg bg-slate-900 px-5 py-3 font-medium text-white disabled:cursor-not-allowed disabled:opacity-70">
              {profileLoading ? 'Saving...' : 'Save changes'}
            </button>
          </form>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold">Change password</h2>
          <p className="mt-2 text-sm text-gray-600">Keep your account secure with a fresh password.</p>

          <form className="mt-6 space-y-4" onSubmit={handlePasswordSubmit}>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Current password</label>
              <input
                type="password"
                value={passwordForm.currentPassword}
                onChange={(event) => setPasswordForm((prev) => ({ ...prev, currentPassword: event.target.value }))}
                className="w-full rounded-lg border border-gray-300 px-4 py-3"
                placeholder="Enter current password"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">New password</label>
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(event) => setPasswordForm((prev) => ({ ...prev, newPassword: event.target.value }))}
                className="w-full rounded-lg border border-gray-300 px-4 py-3"
                placeholder="Enter new password"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Confirm password</label>
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(event) => setPasswordForm((prev) => ({ ...prev, confirmPassword: event.target.value }))}
                className="w-full rounded-lg border border-gray-300 px-4 py-3"
                placeholder="Confirm new password"
              />
            </div>

            <button disabled={passwordLoading} className="rounded-lg border border-slate-300 px-5 py-3 font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-70">
              {passwordLoading ? 'Updating...' : 'Update password'}
            </button>
          </form>
        </section>
      </div>

      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">My blogs</h2>
            <p className="mt-1 text-sm text-gray-600">Your published articles in one place.</p>
          </div>
          <Link to="/create" className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white">
            Create new blog
          </Link>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {blogs.length ? (
            blogs.map((blog) => (
              <Link key={blog._id} to={`/blog/${blog._id}`} className="rounded-2xl border border-gray-200 p-4 transition hover:bg-gray-50">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold">{blog.title}</p>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium uppercase tracking-wide text-slate-600">
                    {blog.category || 'General'}
                  </span>
                </div>
                <p className="mt-3 text-sm text-gray-600 line-clamp-2">{blog.description}</p>
                <p className="mt-4 text-xs text-gray-500">{new Date(blog.createdAt).toLocaleDateString()}</p>
              </Link>
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-6 text-sm text-gray-500 md:col-span-2">
              You have not published any blogs yet.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default ProfilePage;
