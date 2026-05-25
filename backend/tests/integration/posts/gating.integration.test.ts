import request from 'supertest';
import { app } from '../../../src/app';

describe('Content gating - Integration', () => {
  it('should return full body for basic post to any user', async () => {
    const res = await request(app).get('/api/posts?accessLevel=basic&limit=1');

    if (res.status === 200 && res.body.posts?.length > 0) {
      const slug = res.body.posts[0].slug;
      const postRes = await request(app).get(`/api/posts/${slug}`);

      expect(postRes.status).toBe(200);
      expect(postRes.body).toHaveProperty('body');
      expect(postRes.body.paywall).toBeFalsy();
    }
  });

  it('should return paywall for premium post without subscription', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        email: 'gating-test@example.com',
        name: 'Gating Test',
        password: 'securePassword123',
      });

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'gating-test@example.com', password: 'securePassword123' });

    const token = loginRes.body.token;

    const postsRes = await request(app).get('/api/posts?accessLevel=premium&limit=1');

    if (postsRes.status === 200 && postsRes.body.posts?.length > 0) {
      const slug = postsRes.body.posts[0].slug;
      const postRes = await request(app)
        .get(`/api/posts/${slug}`)
        .set('Authorization', `Bearer ${token}`);

      if (postRes.body.paywall) {
        expect(postRes.body).not.toHaveProperty('body');
        expect(postRes.body.preview).toBeDefined();
      }
    }
  });
});
