const jwt = require('jsonwebtoken');
const config = require('../config');
const db = require('../db');

async function requireUser(req, res, next) {
  const header = req.get('Authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Please sign in' });

  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    if (payload.kind !== 'user') return res.status(401).json({ error: 'Please sign in' });
    const found = await db.query('SELECT id, name, email FROM users WHERE id = $1', [payload.sub]);
    if (!found.rowCount) return res.status(401).json({ error: 'Please sign in' });
    req.user = { id: Number(found.rows[0].id), name: found.rows[0].name, email: found.rows[0].email };
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Please sign in' });
    }
    next(err);
  }
}

module.exports = requireUser;