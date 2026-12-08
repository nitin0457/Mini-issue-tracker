import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

// a separate database: it is wiped before and after the tests
process.env.MONGO_URI = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/issue_tracker_test';
process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long';
process.env.NODE_ENV = 'test';
process.env.COOKIE_SECURE = 'false';

const { default: app } = await import('../src/app.js');
const { default: mongoose } = await import('mongoose');
const { default: request } = await import('supertest');
const { default: User } = await import('../src/models/User.js');

const alice = request.agent(app);
const bob = request.agent(app);
const account = { name: 'Alice', email: 'alice@example.com', password: 'secret123' };
let id;
let oldCookie;

before(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await mongoose.connection.dropDatabase();
  await mongoose.syncIndexes();
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('protected routes reject anonymous and forged requests', async () => {
  await request(app).get('/api/issues').expect(401);
  await request(app).post('/api/issues').send({}).expect(401);
  await request(app).get('/api/auth/me').expect(401);
  await request(app).get('/api/issues').set('Cookie', 'token=forged').expect(401);
});

test('register validates input', async () => {
  const res = await alice.post('/api/auth/register').send({ name: 'A', email: 'bad', password: '123' }).expect(400);
  assert.deepEqual(Object.keys(res.body.errors).sort(), ['email', 'name', 'password']);
});

test('register hashes the password and sets an HttpOnly cookie', async () => {
  const res = await alice.post('/api/auth/register').send(account).expect(201);
  const cookie = res.headers['set-cookie'][0];
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Strict/);
  assert.equal(res.body.user.password, undefined);
  oldCookie = cookie.split(';')[0];

  const stored = await User.findOne({ email: account.email }).select('+password');
  assert.notEqual(stored.password, account.password);
  assert.match(stored.password, /^\$2[aby]\$12\$/);
});

test('duplicate email and wrong password are rejected', async () => {
  await request(app).post('/api/auth/register').send({ ...account, email: 'ALICE@example.com' }).expect(409);
  await request(app).post('/api/auth/login').send({ email: account.email, password: 'wrong123' }).expect(401);
  await request(app).post('/api/auth/login').send({ email: { $ne: null }, password: 'x' }).expect(400);
});

test('create, view and update an issue', async () => {
  await alice.post('/api/issues').send({ title: '  ', priority: 'urgent' }).expect(400);
  const created = await alice.post('/api/issues')
    .send({ title: 'Login (button) broken', description: 'Does nothing', priority: 'high', owner: '000000000000000000000000' })
    .expect(201);
  id = created.body.issue._id;
  assert.equal(created.body.issue.status, 'open');
  assert.notEqual(created.body.issue.owner, '000000000000000000000000');

  await alice.get(`/api/issues/${id}`).expect(200);
  const updated = await alice.patch(`/api/issues/${id}`).send({ status: 'in-progress' }).expect(200);
  assert.equal(updated.body.issue.status, 'in-progress');
  await alice.patch(`/api/issues/${id}`).send({ status: 'done' }).expect(400);
  await alice.patch(`/api/issues/${id}`).send({}).expect(400);
  await alice.get('/api/issues/not-an-id').expect(400);
});

test('search by title, status and priority', async () => {
  await alice.post('/api/issues').send({ title: 'Typo on home page', description: 'x', priority: 'low' }).expect(201);
  const count = async (qs) => (await alice.get(`/api/issues?${qs}`).expect(200)).body.issues.length;
  assert.equal(await count(''), 2);
  assert.equal(await count('title=LOGIN'), 1);
  assert.equal(await count('title=(button)'), 1);
  assert.equal(await count('title=.*'), 0);
  assert.equal(await count('status=in-progress'), 1);
  assert.equal(await count('priority=low'), 1);
  assert.equal(await count('priority=low&status=in-progress'), 0);
  await alice.get('/api/issues?status=bogus').expect(400);
});

test('another user cannot see, change or delete the issue', async () => {
  await bob.post('/api/auth/register').send({ ...account, name: 'Bob', email: 'bob@example.com' }).expect(201);
  assert.equal((await bob.get('/api/issues').expect(200)).body.issues.length, 0);
  await bob.get(`/api/issues/${id}`).expect(404);
  await bob.patch(`/api/issues/${id}`).send({ title: 'hacked' }).expect(404);
  await bob.delete(`/api/issues/${id}`).expect(404);
});

test('owner can delete', async () => {
  await alice.delete(`/api/issues/${id}`).expect(200);
  await alice.get(`/api/issues/${id}`).expect(404);
});

test('logout clears the cookie and revokes the old token', async () => {
  await alice.post('/api/auth/logout').expect(200);
  await alice.get('/api/issues').expect(401);
  await request(app).get('/api/issues').set('Cookie', oldCookie).expect(401);
  await alice.post('/api/auth/login').send(account).expect(200);
  await alice.get('/api/issues').expect(200);
});

test('malformed JSON and unknown routes return JSON errors', async () => {
  await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{bad').expect(400);
  const res = await request(app).get('/api/nope').expect(404);
  assert.ok(res.body.message);
});
