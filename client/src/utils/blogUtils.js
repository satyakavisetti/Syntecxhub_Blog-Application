export const BLOG_CATEGORIES = ['Technology', 'Lifestyle', 'Travel', 'Health', 'Business', 'Design'];

export const getReadingTime = (content = '') => {
  if (!content) {
    return '2 min read';
  }

  const words = content.replace(/<[^>]*>/g, '').trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));

  return `${minutes} min read`;
};
