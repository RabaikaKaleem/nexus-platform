const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');

let token, otherUserId;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nexus_test');

  const a = await request(app).post('/api/auth/register').send({
    email: `host${Date.now()}@x.com`,
    password: 'pw1234567',
    fullName: 'Host',
  });
  token = a.body.accessToken;

  const b = await request(app).post('/api/auth/register').send({
    email: `att${Date.now()}@x.com`,
    password: 'pw1234567',
    fullName: 'Attendee',
  });
  otherUserId = b.body.user.id;
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe('meetings', () => {
  let firstId;

  it('creates a meeting', async () => {
    const r = await request(app)
      .post('/api/meetings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Pitch session',
        startsAt: new Date(Date.now() + 3_600_000).toISOString(),
        endsAt: new Date(Date.now() + 7_200_000).toISOString(),
        attendees: [otherUserId],
      });
    expect(r.status).toBe(201);
    firstId = r.body.meeting._id;
  });

  it('rejects overlapping meeting', async () => {
    const r = await request(app)
      .post('/api/meetings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Conflicting',
        startsAt: new Date(Date.now() + 4_500_000).toISOString(),
        endsAt: new Date(Date.now() + 6_000_000).toISOString(),
        attendees: [otherUserId],
      });
    expect(r.status).toBe(409);
  });

  it('lists my meetings', async () => {
    const r = await request(app)
      .get('/api/meetings')
      .set('Authorization', `Bearer ${token}`);
    expect(r.status).toBe(200);
    expect(r.body.meetings.length).toBeGreaterThan(0);
    expect(r.body.meetings[0]._id).toBe(firstId);
  });
});
