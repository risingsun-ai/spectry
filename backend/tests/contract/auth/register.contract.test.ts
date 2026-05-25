// @ts-nocheck
import request from 'supertest';
import { app } from '../../../src/app';
import { prisma } from '../../helpers';

describe('POST /api/auth/register - Contract', () => {
  beforeEach(() => {
    prisma.user.findUnique.mockReset();
    prisma.user.create.mockReset();
  });

  it('should return 201 with user object on valid registration', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue({
      id: '550e8400-e29b-41d4-a716-446655440000',
      email: 'newuser@example.com',
      name: 'New User',
      role: 'user',
      subscriptionTier: 'none',
    });

    const res = await request(app).post('/api/auth/register').send({
      email: 'newuser@example.com',
      name: 'New User',
      password: 'securePassword123',
    });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(String),
      email: 'newuser@example.com',
      name: 'New User',
      role: 'user',
      subscriptionTier: 'none',
    });
    expect(res.body).not.toHaveProperty('passwordHash');
  });

  it('should return 400 for invalid email', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'not-an-email',
      name: 'Test User',
      password: 'securePassword123',
    });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('should return 400 for password too short', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'user@example.com',
      name: 'Test User',
      password: 'short',
    });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('should return 409 for duplicate email', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'existing-user-id',
      email: 'duplicate@example.com',
      name: 'Existing',
      role: 'user',
      subscriptionTier: 'none',
    });

    await request(app).post('/api/auth/register').send({
      email: 'duplicate@example.com',
      name: 'First',
      password: 'securePassword123',
    });

    const res = await request(app).post('/api/auth/register').send({
      email: 'duplicate@example.com',
      name: 'Second',
      password: 'securePassword123',
    });

    expect(res.status).toBe(409);
    expect(res.body.code).toBe('CONFLICT');
  });

  it('should normalize email to lowercase', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue({
      id: '550e8400-e29b-41d4-a716-446655440001',
      email: 'uppercase@example.com',
      name: 'Test User',
      role: 'user',
      subscriptionTier: 'none',
    });

    const res = await request(app).post('/api/auth/register').send({
      email: 'UpperCase@Example.COM',
      name: 'Test User',
      password: 'securePassword123',
    });

    expect(res.status).toBe(201);
    expect(res.body.email).toBe('uppercase@example.com');
  });
});
