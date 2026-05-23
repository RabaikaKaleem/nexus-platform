/**
 * Smoke tests for the auth module.
 * Run with `npm test`. Requires a running MongoDB on MONGO_URI (or use mongodb-memory-server).
 */
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nexus_test');
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe('auth', () => {
  const email = `t${Date.now()}@example.com`;
  const password = 'sup3r-secret';
  let accessToken;

  it('rejects bad email on register', async () => {
    const r = await request(app)
      .post('/api/auth/register')
      .send({ email: 'nope', password, fullName: 'X' });
    expect(r.status).toBe(400);
  });

  it('registers a user', async () => {
    const r = await request(app)
      .post('/api/auth/register')
      .send({ email, password, fullName: 'Test User', role: 'investor' });
    expect(r.status).toBe(201);
    expect(r.body.accessToken).toBeTruthy();
    expect(r.body.user.role).toBe('investor');
    accessToken = r.body.accessToken;
  });

  it('rejects duplicate email', async () => {
    const r = await request(app)
      .post('/api/auth/register')
      .send({ email, password, fullName: 'Test User' });
    expect(r.status).toBe(409);
  });

  it('logs in with valid credentials', async () => {
    const r = await request(app).post('/api/auth/login').send({ email, password });
    expect(r.status).toBe(200);
    expect(r.body.accessToken).toBeTruthy();
  });

  it('rejects invalid password', async () => {
    const r = await request(app).post('/api/auth/login').send({ email, password: 'wrong' });
    expect(r.status).toBe(401);
  });

  it('returns the current user', async () => {
    const r = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(r.status).toBe(200);
    expect(r.body.user.email).toBe(email);
  });

  it('blocks /me without a token', async () => {
    const r = await request(app).get('/api/auth/me');
    expect(r.status).toBe(401);
  });
});
