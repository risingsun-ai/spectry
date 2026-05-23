import Link from 'next/link';
import type { Post } from '@/types';

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  return (
    <Link href={`/blog/${post.slug}`} className="block">
      <article className="rounded-lg border border-gray-200 p-6 transition-shadow hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-medium text-primary-700">
            {post.accessLevel}
          </span>
          {post.publishedAt && (
            <time className="text-sm text-gray-500" dateTime={post.publishedAt}>
              {new Date(post.publishedAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </time>
          )}
        </div>

        <h2 className="mt-3 text-xl font-semibold text-gray-900">{post.title}</h2>
        <p className="mt-2 text-sm text-gray-600 line-clamp-2">{post.summary}</p>

        <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
          {post.author && <span>{post.author.name}</span>}
          {post.commentCount !== undefined && (
            <span>&middot; {post.commentCount} comments</span>
          )}
        </div>
      </article>
    </Link>
  );
}
