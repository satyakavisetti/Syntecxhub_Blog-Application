import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { BLOG_CATEGORIES } from '../utils/blogUtils';

const modules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['link', 'image', 'code-block'],
    ['clean'],
  ],
};

function CreatePostPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState('');
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      description: '',
      category: '',
      content: '',
      image: undefined,
    },
  });

  const content = watch('content');
  const imageFile = watch('image');

  useEffect(() => {
    if (!imageFile?.[0]) {
      setPreviewImage('');
      return undefined;
    }

    const objectUrl = URL.createObjectURL(imageFile[0]);
    setPreviewImage(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  const onSubmit = async (data) => {
    const plainTextContent = data.content?.replace(/<[^>]*>/g, '').trim();

    if (!plainTextContent) {
      toast.error('Please add rich text content for your blog');
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('description', data.description);
      formData.append('category', data.category);
      formData.append('content', data.content);

      if (data.image?.[0]) {
        formData.append('image', data.image[0]);
      }

      await api.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success('Blog created successfully');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create blog');
    } finally {
      setLoading(false);
    }
  };

  const quillValue = useMemo(() => content || '', [content]);

  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-semibold">Create Blog</h1>
      <p className="mt-2 text-sm text-gray-600">Create a polished article with rich formatting and an image.</p>

      <form className="mt-6 space-y-5" onSubmit={handleSubmit(onSubmit)}>
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">Title</label>
          <input
            className={`w-full rounded-lg border px-4 py-3 ${errors.title ? 'border-red-500' : 'border-gray-300'}`}
            placeholder="Enter a compelling title"
            {...register('title', { required: 'Title is required', minLength: { value: 5, message: 'Title must be at least 5 characters' } })}
          />
          {errors.title && <p className="mt-1 text-sm text-red-500">{errors.title.message}</p>}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">Description</label>
          <input
            className={`w-full rounded-lg border px-4 py-3 ${errors.description ? 'border-red-500' : 'border-gray-300'}`}
            placeholder="Short description"
            {...register('description', { required: 'Description is required', minLength: { value: 10, message: 'Description must be at least 10 characters' } })}
          />
          {errors.description && <p className="mt-1 text-sm text-red-500">{errors.description.message}</p>}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">Category</label>
          <select
            className={`w-full rounded-lg border px-4 py-3 ${errors.category ? 'border-red-500' : 'border-gray-300'}`}
            {...register('category', { required: 'Category is required' })}
          >
            <option value="">Select a category</option>
            {BLOG_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && <p className="mt-1 text-sm text-red-500">{errors.category.message}</p>}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">Content</label>
          <ReactQuill
            theme="snow"
            value={quillValue}
            modules={modules}
            onChange={(value) => setValue('content', value, { shouldValidate: true })}
          />
          {errors.content && <p className="mt-2 text-sm text-red-500">{errors.content.message}</p>}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">Featured Image</label>
          <input
            type="file"
            accept="image/*"
            className={`w-full rounded-lg border border-gray-300 px-4 py-3 ${errors.image ? 'border-red-500' : ''}`}
            {...register('image', { required: 'Featured image is required' })}
          />
          {errors.image && <p className="mt-1 text-sm text-red-500">{errors.image.message}</p>}

          {previewImage ? (
            <div className="mt-4 overflow-hidden rounded-xl border border-gray-200">
              <img src={previewImage} alt="Preview" className="h-56 w-full object-cover" />
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4 text-sm text-gray-500">
              Image preview will appear here after you choose a file.
            </div>
          )}
        </div>

        <button disabled={loading} className="rounded-lg bg-slate-900 px-5 py-3 font-medium text-white disabled:cursor-not-allowed disabled:opacity-70">
          {loading ? 'Publishing...' : 'Publish Blog'}
        </button>
      </form>
    </div>
  );
}

export default CreatePostPage;
