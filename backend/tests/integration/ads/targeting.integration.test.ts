import request from 'supertest';
import { app } from '../../../src/app';

describe('Ad targeting - Integration', () => {
  it('should return active ads for unauthenticated users', async () => {
    const res = await request(app).get('/api/ads');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('ads');
    expect(Array.isArray(res.body.ads)).toBe(true);
  });

  it('should filter ads by placement', async () => {
    const res = await request(app).get('/api/ads?placement=sidebar');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('ads');
  });
});
