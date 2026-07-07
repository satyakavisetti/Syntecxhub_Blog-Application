import { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';

function MainLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error(error);
    } finally {
      logout();
      toast.success('Logged out successfully');
      navigate('/login');
      setMobileMenuOpen(false);
    }
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    ...(user ? [{ to: '/create', label: 'Create Blog' }, { to: '/profile', label: 'Profile' }] : []),
    ...(user?.role === 'admin' ? [{ to: '/admin', label: 'Admin' }] : []),
  ];

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-gray-200 bg-white/90 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 font-semibold text-white">
              B
            </div>
            <div>
              <p className="text-lg font-semibold">Blog App</p>
              <p className="text-xs text-gray-500 dark:text-slate-400">Write. Share. Grow.</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
            {navLinks.map((link) => (
              <Link key={link.to} to={link.to} className="transition hover:text-slate-900 dark:hover:text-white">
                {link.label}
              </Link>
            ))}
            <button
              onClick={toggleTheme}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm transition hover:bg-gray-50 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
            </button>
            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                    {user.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span className="text-sm">{user.name || 'User'}</span>
                </div>
                <button onClick={handleLogout} className="rounded-lg border border-red-200 px-3 py-2 text-red-500 transition hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-950/50">
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="rounded-lg border border-gray-300 px-3 py-2 transition hover:bg-gray-50 dark:border-slate-700 dark:hover:bg-slate-800">
                  Login
                </Link>
                <Link to="/register" className="rounded-lg bg-slate-900 px-3 py-2 text-white transition hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600">
                  Register
                </Link>
              </div>
            )}
          </nav>

          <button
            className="rounded-lg border border-gray-300 p-2 text-gray-700 md:hidden dark:border-slate-700 dark:text-slate-100"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" />
            </svg>
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-gray-200 bg-white px-4 py-4 md:hidden dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-3 text-sm font-medium">
              {navLinks.map((link) => (
                <Link key={link.to} to={link.to} onClick={() => setMobileMenuOpen(false)} className="rounded-lg px-2 py-2 hover:bg-gray-50 dark:hover:bg-slate-800">
                  {link.label}
                </Link>
              ))}
              {user ? (
                <>
                  <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-3 py-3 dark:border-slate-700 dark:bg-slate-800">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                      {user.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <span>{user.name || 'User'}</span>
                  </div>
                  <button onClick={handleLogout} className="rounded-lg border border-red-200 px-3 py-2 text-left text-red-500">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="rounded-lg border border-gray-300 px-3 py-2 text-center dark:border-slate-700">
                    Login
                  </Link>
                  <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="rounded-lg bg-slate-900 px-3 py-2 text-center text-white dark:bg-slate-700">
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;
