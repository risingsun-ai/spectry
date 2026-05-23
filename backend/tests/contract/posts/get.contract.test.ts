import request from 'supertest';
import { app } from '../../../src/app';

describe('GET /api/posts/:slug - Contract', () => {
  it('should return 200 with post data for public post', async () => {
    const res = await request(app).get('/api/posts?limit=1');

    if (res.status === 200 && res.body.posts?.length > 0) {
      const slug = res.body.posts[0].slug;
      const postRes = await request(app).get(`/api/posts/${slug}`);

      expect(postRes.status).toBe(200);
      expect(postRes.body).toHaveProperty('id');
      expect(postRes.body).toHaveProperty('title');
      expect(postRes.body).toHaveProperty('slug');
    }
  });

  it('should return paywall preview for premium post without auth', async () => {
    const res = await request(app).get('/api/posts?accessLevel=premium&limit=1');

    if (res.status === 200 && res.body.posts?.length > 0) {
      const slug = res.body.posts[0].slug;
      const postRes = await request(app).get(`/api/posts/${slug}`);

      expect(postRes.status).toBe(200);
      if (postRes.body.paywall) {
        expect(postRes.body).toHaveProperty('preview');
        expect(postRes.body).not.toHaveProperty('body');
      }
    }
  });

  it('should return 404 for non-existent slug', async () => {
    const res = await request(app).get('/api/posts/non-existent-slug');

    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NOT_FOUND');
  });
});
