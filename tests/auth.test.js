/**
 * tests/auth.test.js
 * -----------------------------------------------------------------------
 * Integration tests for /api/auth/* using Jest + Supertest. Run with
 * `npm test`. Uses an isolated test SQLite database (see tests/setup.js)
 * so it never touches your real database.sqlite file.
 * -----------------------------------------------------------------------
 */

require('./setup');
const request = require('supertest');
const app = require('../app');

beforeAll(async () => {
  await app.dbReady;
});

describe('POST /api/auth/signup', () => {
  it('creates a new user and returns a JWT (201)', async () => {
    const res = await request(app).post('/api/auth/signup').send({
      name: 'Alice Example',
      email: 'alice@example.com',
      password: 'Password123',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('alice@example.com');
    expect(res.body.data.token).toBeDefined();
  });

  it('rejects duplicate emails (400)', async () => {
    await request(app).post('/api/auth/signup').send({
      name: 'Bob Example',
      email: 'bob@example.com',
      password: 'Password123',
    });

    const res = await request(app).post('/api/auth/signup').send({
      name: 'Bob Again',
      email: 'bob@example.com',
      password: 'Password123',
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('rejects an invalid email format (400)', async () => {
    const res = await request(app).post('/api/auth/signup').send({
      name: 'Charlie',
      email: 'not-an-email',
      password: 'Password123',
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.errors.some((e) => e.field === 'email')).toBe(true);
  });

  it('rejects a too-short password (400)', async () => {
    const res = await request(app).post('/api/auth/signup').send({
      name: 'Dana',
      email: 'dana@example.com',
      password: '123',
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.errors.some((e) => e.field === 'password')).toBe(true);
  });
});

describe('POST /api/auth/login', () => {
  beforeAll(async () => {
    await request(app).post('/api/auth/signup').send({
      name: 'Login Tester',
      email: 'login-tester@example.com',
      password: 'Password123',
    });
  });

  it('logs in with correct credentials (200)', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'login-tester@example.com',
      password: 'Password123',
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.token).toBeDefined();
  });

  it('rejects an incorrect password (401)', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'login-tester@example.com',
      password: 'WrongPassword',
    });

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects a non-existent email (401)', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'Password123',
    });

    expect(res.statusCode).toBe(401);
  });
});

describe('POST /api/auth/reset-password', () => {
  beforeAll(async () => {
    await request(app).post('/api/auth/signup').send({
      name: 'Reset Tester',
      email: 'reset-tester@example.com',
      password: 'OldPassword123',
    });
  });

  it('generates a reset token for a known email (200)', async () => {
    const res = await request(app).post('/api/auth/reset-password').send({
      email: 'reset-tester@example.com',
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.resetToken).toBeDefined();
  });

  it('completes a reset and allows login with the new password (200)', async () => {
    const requestRes = await request(app).post('/api/auth/reset-password').send({
      email: 'reset-tester@example.com',
    });
    const { resetToken } = requestRes.body.data;

    const confirmRes = await request(app).post('/api/auth/reset-password').send({
      token: resetToken,
      newPassword: 'BrandNewPassword123',
    });
    expect(confirmRes.statusCode).toBe(200);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'reset-tester@example.com',
      password: 'BrandNewPassword123',
    });
    expect(loginRes.statusCode).toBe(200);
  });

  it('rejects an invalid reset token (400)', async () => {
    const res = await request(app).post('/api/auth/reset-password').send({
      token: 'not-a-real-token',
      newPassword: 'Whatever123',
    });

    expect(res.statusCode).toBe(400);
  });
});

describe('POST /api/auth/logout', () => {
  it('clears the auth cookie and returns 200', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
