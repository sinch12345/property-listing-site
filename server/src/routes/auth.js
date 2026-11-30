const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const config = require('../config');
const db = require('../db');
const limits = require('../middleware/limits');
const requireUser = require('../middleware/user');

const router = express.Router();
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.string().trim().toLowerCase().email('Enter a valid email').max(254),
  password: z.string().min(8, 'Use at least 8 characters').max(100)
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(100)
});

function issue(user) {
  const token = jwt.sign({ sub: user.id, kind: 'user' }, config.jwtSecret, { algorithm: 'HS256', expiresIn: '7d' });
  return { token, user: { id: Number(user.id), name: user.name, email: user.email } };
}

router.post('/register', limits.forms, async (req, res, next) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    const fields = {};
    parsed.error.issues.forEach((i) => { fields[i.path[0]] = i.message; });
    return res.status(400).json({ error: 'Invalid input', fields });
  }
  const { name, email, password } = parsed.data;
  try {
    const hash = await bcrypt.hash(password, 12);
    const result = await db.query(
      `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
       ON CONFLICT (email) DO NOTHING RETURNING id, name, email`,
      [name, email, hash]
    );
    if (!result.rowCount) {
      return res.status(409).json({ error: 'An account with this email already exists. Try signing in.' });
    }
    res.status(201).json(issue(result.rows[0]));
  } catch (err) {
    next(err);
  }
});

router.post('/login', limits.login, async (req, res, next) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Email and password are required' });
  try {
    const found = await db.query('SELECT id, name, email, password_hash FROM users WHERE email = $1', [parsed.data.email]);
    const row = found.rows[0];
    const hash = row && row.password_hash ? row.password_hash : DUMMY_HASH;
    const ok = await bcrypt.compare(parsed.data.password, hash);
    if (!row || !row.password_hash || !ok) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    res.json(issue(row));
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireUser, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;