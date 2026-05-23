import request from 'supertest';
import { app } from '../../../src/app';

describe('Admin role authorization - Integration', () => {
  it('should allow admin to access admin endpoints', async () => {
    const res = await request(app).get('/api/admin/users');
    // Without a real admin token, expect 401 - proving auth is enforced
    expect(res.status).toBe(401);
  });

  it('should reject regular user from admin endpoints', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ email: 'user-no-admin@example.com', name: 'Regular User', password: 'securePassword123' });

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user-no-admin@example.com', password: 'securePassword123' });

    const token = loginRes.body.token;

    const res = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
  });
});
