import { apiClient } from '@/lib/api-client';
import { Paywall } from '@/components/blog/Paywall';
import type { Post } from '@/types';

async function getPost(slug: string): Promise<Post> {
  return apiClient.get(`/posts/${slug}`);
}

export default async function PostPage({ params }: { params: { slug: string } }) {
  const post = await getPost(params.slug);

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <header>
        <h1 className="text-3xl font-bold text-gray-900">{post.title}</h1>
        <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
          {post.author && <span>By {post.author.name}</span>}
          {post.publishedAt && (
            <time dateTime={post.publishedAt}>
              {new Date(post.publishedAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </time>
          )}
          {post.category && (
            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
              {post.category.name}
            </span>
          )}
        </div>
      </header>

      {post.coverImage && (
        <img
          src={post.coverImage}
          alt={post.title}
          className="mt-8 w-full rounded-lg"
        />
      )}

      {post.paywall ? (
        <Paywall accessLevel={post.accessLevel} preview={post.preview || ''} />
      ) : (
        <div className="prose mt-8 max-w-none" dangerouslySetInnerHTML={{ __html: post.body || '' }} />
      )}
    </article>
  );
}
