import request from 'supertest';
import { app } from '../../../src/app';

describe('GET /api/admin/users - Contract', () => {
  it('should return 401 without authentication', async () => {
    const res = await request(app).get('/api/admin/users');
    expect(res.status).toBe(401);
  });

  it('should return 403 for non-admin user', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ email: 'nonadmin@example.com', name: 'Non Admin', password: 'securePassword123' });

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nonadmin@example.com', password: 'securePassword123' });

    const token = loginRes.body.token;

    const res = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.code).toBe('FORBIDDEN');
  });
});
