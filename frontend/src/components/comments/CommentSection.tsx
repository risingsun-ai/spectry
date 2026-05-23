'use client';

import { useSession } from 'next-auth/react';
import { signIn } from 'next-auth/react';
import { useState } from 'react';
import type { Comment } from '@/types';

interface CommentSectionProps {
  postId: string;
  comments: Comment[];
}

export function CommentSection({ postId, comments }: CommentSectionProps) {
  const { data: session } = useSession();
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localComments, setLocalComments] = useState(comments);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!session) {
      signIn(undefined, { callbackUrl: window.location.pathname });
      return;
    }

    setSubmitting(true);
    try {
      const token = (session.user as Record<string, unknown>).accessToken as string;
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ postId, body }),
      });

      if (res.ok) {
        setBody('');
        const newComment = await res.json();
        setLocalComments((prev) => [...prev, newComment]);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mt-12">
      <h2 className="text-xl font-bold text-gray-900">Comments</h2>

      <div className="mt-6 space-y-6">
        {localComments.length === 0 ? (
          <p className="text-sm text-gray-500">No comments yet. Be the first!</p>
        ) : (
          localComments.map((comment) => (
            <div key={comment.id} className="rounded-lg border border-gray-200 p-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-900">{comment.author.name}</span>
                <time className="text-xs text-gray-500">
                  {new Date(comment.createdAt).toLocaleDateString()}
                </time>
              </div>
              <p className="mt-2 text-sm text-gray-700">{comment.body}</p>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-8">
        <label htmlFor="comment" className="block text-sm font-medium text-gray-700">
          {session ? 'Add a comment' : 'Sign in to comment'}
        </label>
        {session && (
          <>
            <textarea
              id="comment"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={3}
              minLength={5}
              required
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              placeholder="Write your comment..."
            />
            <button
              type="submit"
              disabled={submitting || body.length < 5}
              className="mt-2 rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
            >
              {submitting ? 'Posting...' : 'Post comment'}
            </button>
          </>
        )}
      </form>
    </section>
  );
}
