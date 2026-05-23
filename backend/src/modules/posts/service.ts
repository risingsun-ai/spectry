import { prisma } from '../../prisma/client';
import { NotFoundError } from '../../utils/errors';

const TIER_PRIORITY: Record<string, number> = {
  none: 0,
  basic: 1,
  standard: 2,
  premium: 3,
};

export function canAccessContent(userTier: string, accessLevel: string): boolean {
  return (TIER_PRIORITY[userTier] || 0) >= (TIER_PRIORITY[accessLevel] || 0);
}

export async function listPublishedPosts(options: {
  categoryId?: string;
  page: number;
  limit: number;
  accessLevel?: string;
  userTier?: string;
}) {
  const { categoryId, page, limit, accessLevel, userTier } = options;
  const skip = (page - 1) * limit;

  const where: Record<string, unknown> = {
    published: true,
    deletedAt: null,
  };

  if (categoryId) {
    where.categoryId = categoryId;
  }
  if (accessLevel) {
    where.accessLevel = accessLevel;
  }

  if (!userTier || userTier === 'none') {
    where.accessLevel = 'basic';
  } else if (userTier === 'basic') {
    where.accessLevel = { in: ['basic'] };
  } else if (userTier === 'standard') {
    where.accessLevel = { in: ['basic', 'standard'] };
  }

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      select: {
        id: true,
        title: true,
        slug: true,
        summary: true,
        coverImage: true,
        accessLevel: true,
        publishedAt: true,
        author: { select: { name: true, image: true } },
        category: { select: { name: true, slug: true } },
        _count: { select: { comments: { where: { status: 'approved' } } } },
      },
      orderBy: { publishedAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.post.count({ where }),
  ]);

  return {
    posts: posts.map((p: Record<string, unknown> & { _count: { comments: number } }) => ({
      ...p,
      commentCount: p._count.comments,
      _count: undefined,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getPostBySlug(slug: string, userTier?: string) {
  const post = await prisma.post.findUnique({
    where: { slug, deletedAt: null },
    select: {
      id: true,
      title: true,
      slug: true,
      summary: true,
      body: true,
      coverImage: true,
      accessLevel: true,
      published: true,
      featured: true,
      publishedAt: true,
      author: { select: { name: true, image: true } },
      category: { select: { name: true, slug: true } },
      comments: {
        where: { status: 'approved' },
        select: {
          id: true,
          body: true,
          createdAt: true,
          author: { select: { name: true, image: true } },
        },
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  if (!post || !post.published) {
    throw new NotFoundError('Post');
  }

  const tier = userTier || 'none';
  const hasAccess = canAccessContent(tier, post.accessLevel);

  if (hasAccess) {
    return post;
  }

  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    summary: post.summary,
    accessLevel: post.accessLevel,
    paywall: true,
    preview: post.body?.substring(0, 200) || '',
    author: post.author,
    category: post.category,
    publishedAt: post.publishedAt,
  };
}
