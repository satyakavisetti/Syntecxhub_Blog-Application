import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import BlogCard from '../components/BlogCard';
import api from '../services/api';
import { getReadingTime } from '../utils/blogUtils';

const PAGE_SIZE = 6;

function HomePage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();

        if (search.trim()) {
          params.append('search', search.trim());
        }

        const response = await api.get(`/posts?${params.toString()}`);
        setBlogs(response.data.posts || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    const timeout = setTimeout(fetchBlogs, 300);
    return () => clearTimeout(timeout);
  }, [search]);

  const categories = useMemo(() => {
    const uniqueCategories = new Set(blogs.map((blog) => blog.category).filter(Boolean));
    return ['all', ...Array.from(uniqueCategories)];
  }, [blogs]);

  const filteredBlogs = useMemo(() => {
    return blogs.filter((blog) => {
      const matchesCategory = category === 'all' || blog.category === category;
      return matchesCategory;
    });
  }, [blogs, category]);

  const totalPages = Math.max(1, Math.ceil(filteredBlogs.length / PAGE_SIZE));
  const paginatedBlogs = filteredBlogs.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [search, category]);

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-gradient-to-r from-slate-900 to-slate-700 p-8 text-white shadow-lg sm:p-10">
        <div className="max-w-2xl">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-300">Explore stories</p>
          <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">Find the ideas, insights, and inspiration that matter.</h1>
          <p className="mt-4 text-sm text-slate-300 sm:text-base">
            Discover the latest posts from talented writers and stay updated with trending topics.
          </p>
        </div>
        <div className="mt-8 flex flex-col gap-3 rounded-2xl bg-white/10 p-3 backdrop-blur sm:flex-row">
          <label className="sr-only" htmlFor="blog-search">Search blogs</label>
          <input
            id="blog-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search blogs"
            className="w-full rounded-xl border border-white/20 bg-white/90 px-4 py-3 text-slate-900 outline-none"
          />
          <label className="sr-only" htmlFor="category-filter">Filter by category</label>
          <select
            id="category-filter"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-white/20 bg-white/90 px-4 py-3 text-slate-900 outline-none"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === 'all' ? 'All Categories' : item}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Latest Blogs</h2>
            <span className="text-sm text-gray-500">Updated regularly</span>
          </div>
          {loading ? (
            <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">Loading blogs...</div>
          ) : paginatedBlogs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">No blogs found for this search.</div>
          ) : (
            <div className="space-y-4">
              {paginatedBlogs.map((blog) => (
                <BlogCard key={blog._id} blog={blog} />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Popular Blogs</h2>
            <div className="mt-4 space-y-3">
              {blogs.slice(0, 3).map((blog) => (
                <div key={blog._id} className="rounded-xl border border-gray-200 p-3">
                  <p className="text-sm font-semibold">{blog.title}</p>
                  <p className="mt-1 text-xs text-gray-500">{blog.category || 'General'}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm">
            <h2 className="text-xl font-semibold">Publish your story</h2>
            <p className="mt-2 text-sm text-slate-300">Join the community, share your experience, and grow your audience.</p>
            <Link to="/create" className="mt-4 inline-flex rounded-lg bg-white px-4 py-2 text-sm font-medium text-slate-900">
              Create Blog
            </Link>
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">All Blogs</h2>
          <p className="text-sm text-gray-500">{filteredBlogs.length} results</p>
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {paginatedBlogs.map((blog) => (
            <article key={blog._id} className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="h-40 bg-gradient-to-br from-slate-200 to-slate-100" />
              <div className="p-5">
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>{blog.category || 'General'}</span>
                  <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
                </div>
                <h3 className="mt-3 text-lg font-semibold">{blog.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{blog.description}</p>
                <Link to={`/blog/${blog._id}`} className="mt-4 inline-flex text-sm font-medium text-slate-900">
                  Read more →
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            disabled={page === 1}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1)))}
            disabled={page === totalPages}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
