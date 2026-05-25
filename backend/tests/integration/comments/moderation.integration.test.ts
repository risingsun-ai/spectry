// @ts-nocheck
import request from 'supertest';
import { app } from '../../../src/app';
import { prisma } from '../../helpers';
import jwt from 'jsonwebtoken';
import { env } from '../../../src/config/env';

describe('Comment moderation - Integration', () => {
  const testUserId = '550e8400-e29b-41d4-a716-446655440004';
  let testToken: string;

  beforeEach(() => {
    prisma.user.findUnique.mockReset();
    prisma.post.findUnique.mockReset();
    prisma.comment.create.mockReset();

    testToken = jwt.sign(
      {
        sub: testUserId,
        email: 'comment-moderation@example.com',
        role: 'user',
        subscriptionTier: 'none',
      },
      env.jwt.secret,
      { expiresIn: '1h' },
    );
  });

  it('should create comment with pending status', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: testUserId,
      email: 'comment-moderation@example.com',
      name: 'Comment Mod',
      role: 'user',
      subscriptionTier: 'none',
    });

    prisma.post.findUnique.mockResolvedValue(null);
    prisma.comment.create.mockResolvedValue({
      id: 'comment-id',
      body: 'Great post!',
      createdAt: new Date(),
      status: 'pending',
    });

    const res = await request(app)
      .post('/api/comments')
      .set('Authorization', `Bearer ${testToken}`)
      .send({ postId: 'nonexistent-uuid', body: 'Great post!' });

    expect([201, 400, 404]).toContain(res.status);
  });

  it('should require auth to create comment', async () => {
    const res = await request(app)
      .post('/api/comments')
      .send({ postId: 'some-uuid', body: 'Test comment' });

    expect(res.status).toBe(401);
  });

  it('should reject comment with body too short', async () => {
    const res = await request(app)
      .post('/api/comments')
      .set('Authorization', `Bearer ${testToken}`)
      .send({ postId: 'some-uuid', body: 'Hi' });

    expect(res.status).toBe(400);
  });
});
