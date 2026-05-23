import request from 'supertest';
import { app } from '../../../src/app';

describe('GET /api/categories - Contract', () => {
  it('should return 200 with categories array', async () => {
    const res = await request(app).get('/api/categories');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('categories');
    expect(Array.isArray(res.body.categories)).toBe(true);
  });

  it('should return categories with id, name, slug', async () => {
    const res = await request(app).get('/api/categories');

    if (res.body.categories.length > 0) {
      const category = res.body.categories[0];
      expect(category).toHaveProperty('id');
      expect(category).toHaveProperty('name');
      expect(category).toHaveProperty('slug');
    }
  });
});
