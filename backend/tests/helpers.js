const { pool } = require('../src/config/database');
const request = require('supertest');
const app = require('../src/app');
async function resetDb() {
  await pool.query('TRUNCATE glucose_readings, users RESTART IDENTITY CASCADE');
}
async function createUser(email='person@example.com') {
  const reg = await request(app).post('/api/auth/register').send({ name:'Test Person', email, password:'Password123' });
  return { token: reg.body.data.token, user: reg.body.data.user };
}
module.exports = { pool, request, app, resetDb, createUser };
