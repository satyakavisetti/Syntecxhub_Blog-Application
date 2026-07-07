import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
        <h1 className="text-4xl font-semibold">404</h1>
        <p className="mt-3 text-gray-600">The page you are looking for does not exist.</p>
        <Link to="/" className="mt-6 inline-block rounded-lg bg-slate-900 px-5 py-3 font-medium text-white">
          Go Home
        </Link>
      </div>
    </div>
  );
}

export default NotFoundPage;
