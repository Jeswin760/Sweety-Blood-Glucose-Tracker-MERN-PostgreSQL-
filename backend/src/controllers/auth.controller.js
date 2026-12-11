const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');
const HttpError = require('../utils/httpError');

function tokenFor(user) {
  return jwt.sign({ name: user.name, email: user.email }, process.env.JWT_SECRET, {
    subject: String(user.id), expiresIn: process.env.JWT_EXPIRES_IN || '1d'
  });
}
async function register(req, res, next) {
  try {
    const { name, email, password } = req.body || {};
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanName = typeof name === 'string' ? name.trim() : '';
    const errors = [];
    if (!cleanName || cleanName.length > 100) errors.push('Name is required and must be at most 100 characters');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || normalizedEmail.length > 255) errors.push('A valid email is required');
    if (typeof password !== 'string' || password.length < 8) errors.push('Password must contain at least 8 characters');
    if (errors.length) throw new HttpError(400, 'Validation failed', errors);
    const rounds = Number(process.env.BCRYPT_ROUNDS || 12);
    const passwordHash = await bcrypt.hash(password, rounds);
    const result = await pool.query(
      'INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) RETURNING id,name,email,created_at',
      [cleanName, normalizedEmail, passwordHash]
    );
    const user = result.rows[0];
    res.status(201).json({ success: true, message: 'Registration successful', data: { user, token: tokenFor(user) } });
  } catch (err) { next(err); }
}
async function login(req, res, next) {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = req.body?.password;
    const result = await pool.query('SELECT id,name,email,password_hash FROM users WHERE lower(email)=lower($1)', [email]);
    const user = result.rows[0];
    if (!user || typeof password !== 'string' || !(await bcrypt.compare(password, user.password_hash)))
      throw new HttpError(401, 'Invalid email or password');
    const safeUser = { id: user.id, name: user.name, email: user.email };
    res.json({ success: true, message: 'Login successful', data: { user: safeUser, token: tokenFor(safeUser) } });
  } catch (err) { next(err); }
}
function me(req, res) {
  res.json({ success: true, message: 'Current user', data: { user: req.user } });
}
module.exports = { register, login, me };
