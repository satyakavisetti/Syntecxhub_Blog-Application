import { Link } from 'react-router-dom';
import { getReadingTime } from '../utils/blogUtils';

function BlogCard({ blog }) {
  const image = blog.image || '';
  const publishedDate = blog.createdAt ? new Date(blog.createdAt).toLocaleDateString() : 'Recently published';
  const readingTime = getReadingTime(blog.content || '');

  return (
    <article className="group overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="h-44 overflow-hidden bg-gradient-to-br from-slate-200 to-slate-100">
        {image ? (
          <img src={image} alt={blog.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm font-medium uppercase tracking-[0.25em] text-slate-500">
            Featured Post
          </div>
        )}
      </div>

      <div className="p-5">
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium uppercase tracking-wide text-slate-600">
            {blog.category || 'General'}
          </span>
          <span>{publishedDate}</span>
        </div>

        <h3 className="mt-4 text-xl font-semibold text-slate-900">{blog.title}</h3>
        <p className="mt-2 text-sm text-gray-600 line-clamp-3">{blog.description}</p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-500">
          <span>By {blog.author?.name || 'Unknown Author'}</span>
          <span>{readingTime}</span>
        </div>

        <Link
          to={`/blog/${blog._id}`}
          className="mt-5 inline-flex items-center rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          Read More
        </Link>
      </div>
    </article>
  );
}

export default BlogCard;
