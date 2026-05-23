import { prisma } from '../../prisma/client';
import { NotFoundError, ValidationError } from '../../utils/errors';

export async function listUsers(options: {
  page: number;
  limit: number;
  search?: string;
  role?: string;
  subscriptionTier?: string;
}) {
  const { page, limit, search, role, subscriptionTier } = options;
  const skip = (page - 1) * limit;

  const where: Record<string, unknown> = { deletedAt: null };

  if (search) {
    where.OR = [
      { email: { contains: search, mode: 'insensitive' } },
      { name: { contains: search, mode: 'insensitive' } },
    ];
  }
  if (role) {
    where.role = role;
  }
  if (subscriptionTier) {
    where.subscriptionTier = subscriptionTier;
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        subscriptionTier: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function suspendUser(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new NotFoundError('User');

  await prisma.user.update({
    where: { id: userId },
    data: { deletedAt: new Date() },
  });

  return { message: 'User suspended successfully.' };
}

export async function listAllPosts(options: { page: number; limit: number }) {
  const { page, limit } = options;
  const skip = (page - 1) * limit;

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        title: true,
        slug: true,
        accessLevel: true,
        published: true,
        featured: true,
        publishedAt: true,
        author: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.post.count({ where: { deletedAt: null } }),
  ]);

  return {
    posts,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function createPost(data: {
  title: string;
  summary: string;
  body: string;
  categoryId: string;
  accessLevel: string;
  authorId: string;
  coverImage?: string;
  published?: boolean;
  featured?: boolean;
}) {
  const slug = data.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const existing = await prisma.post.findUnique({ where: { slug } });
  if (existing) throw new ValidationError('Slug already exists');

  const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
  if (!category) throw new ValidationError('Invalid category');

  const post = await prisma.post.create({
    data: {
      title: data.title,
      slug,
      summary: data.summary,
      body: data.body,
      coverImage: data.coverImage,
      authorId: data.authorId,
      categoryId: data.categoryId,
      accessLevel: data.accessLevel as 'basic' | 'standard' | 'premium',
      published: data.published ?? false,
      featured: data.featured ?? false,
      publishedAt: data.published ? new Date() : null,
    },
    select: {
      id: true,
      slug: true,
      publishedAt: true,
    },
  });

  return post;
}

export async function listPendingComments() {
  return prisma.comment.findMany({
    where: { status: 'pending' },
    select: {
      id: true,
      body: true,
      createdAt: true,
      author: { select: { name: true } },
      post: { select: { title: true, slug: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function updateCommentStatus(commentId: string, status: 'approved' | 'rejected') {
  const comment = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!comment) throw new NotFoundError('Comment');

  await prisma.comment.update({
    where: { id: commentId },
    data: { status },
  });

  return { message: 'Status updated successfully.' };
}

export async function listSubscriptions(options: { page: number; limit: number }) {
  const { page, limit } = options;
  const skip = (page - 1) * limit;

  const [subscriptions, total] = await Promise.all([
    prisma.subscription.findMany({
      select: {
        id: true,
        userId: true,
        tier: true,
        status: true,
        startDate: true,
        endDate: true,
        createdAt: true,
        user: { select: { email: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.subscription.count(),
  ]);

  return {
    subscriptions,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}
