import { apiClient } from '@/lib/api-client';
import { PostCard } from '@/components/blog/PostCard';
import type { Post } from '@/types';

async function getPosts(): Promise<{ posts: Post[]; pagination: { page: number; totalPages: number } }> {
  return apiClient.get('/posts');
}

export default async function BlogPage() {
  const data = await getPosts();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-900">Blog</h1>
      <p className="mt-2 text-gray-600">Browse our latest posts and articles.</p>

      <div className="mt-8 space-y-6">
        {data.posts.length === 0 ? (
          <p className="text-gray-500">No posts available yet.</p>
        ) : (
          data.posts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
}
