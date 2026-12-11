const bcrypt = require('bcrypt');
const { pool, request, app, resetDb } = require('./helpers');
beforeEach(resetDb);
afterAll(async () => pool.end());
test('registers user and stores bcrypt hash', async () => {
  const res = await request(app).post('/api/auth/register').send({name:'A User',email:'A@Example.com',password:'Password123'});
  expect(res.status).toBe(201);
  const db = await pool.query('SELECT password_hash,email FROM users');
  expect(db.rows[0].email).toBe('a@example.com');
  expect(await bcrypt.compare('Password123', db.rows[0].password_hash)).toBe(true);
});
test('rejects duplicate email and logs in', async () => {
  await request(app).post('/api/auth/register').send({name:'A User',email:'a@example.com',password:'Password123'});
  const duplicate = await request(app).post('/api/auth/register').send({name:'A User',email:'A@example.com',password:'Password123'});
  expect(duplicate.status).toBe(409);
  const login = await request(app).post('/api/auth/login').send({email:'a@example.com',password:'Password123'});
  expect(login.status).toBe(200);
  expect(login.body.data.token).toBeTruthy();
});
test('rejects bad credentials and missing/invalid token', async () => {
  await request(app).post('/api/auth/register').send({name:'A User',email:'a@example.com',password:'Password123'});
  expect((await request(app).post('/api/auth/login').send({email:'a@example.com',password:'wrong'})).status).toBe(401);
  expect((await request(app).get('/api/readings')).status).toBe(401);
  expect((await request(app).get('/api/readings').set('Authorization','Bearer invalid')).status).toBe(401);
});
