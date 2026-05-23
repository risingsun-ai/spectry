import { prisma } from '../../prisma/client';
import { NotFoundError } from '../../utils/errors';

export async function listApprovedComments(postId: string, page: number = 1, limit: number = 20) {
  const skip = (page - 1) * limit;

  const [comments, total] = await Promise.all([
    prisma.comment.findMany({
      where: { postId, status: 'approved' },
      select: {
        id: true,
        body: true,
        createdAt: true,
        author: { select: { name: true, image: true } },
      },
      orderBy: { createdAt: 'asc' },
      skip,
      take: limit,
    }),
    prisma.comment.count({ where: { postId, status: 'approved' } }),
  ]);

  return {
    comments,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function createComment(userId: string, postId: string, body: string) {
  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post) throw new NotFoundError('Post');

  const comment = await prisma.comment.create({
    data: {
      body,
      authorId: userId,
      postId,
      status: 'pending',
    },
    select: {
      id: true,
      body: true,
      createdAt: true,
      status: true,
      author: { select: { name: true, image: true } },
    },
  });

  return comment;
}
