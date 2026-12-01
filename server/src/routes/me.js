const express = require('express');
const { z } = require('zod');
const db = require('../db');
const requireUser = require('../middleware/user');

const router = express.Router();
router.use(requireUser);

async function currentIds(client, userId) {
  const r = await client.query(
    `SELECT f.property_id FROM favorites f
     JOIN properties p ON p.id = f.property_id
     WHERE f.user_id = $1 AND p.status = 'approved'`,
    [userId]
  );
  return r.rows.map((x) => Number(x.property_id));
}

router.get('/favorites', async (req, res, next) => {
  try {
    res.json({ ids: await currentIds(db, req.user.id) });
  } catch (err) {
    next(err);
  }
});

const putSchema = z.object({
  ids: z.array(z.coerce.number().int().positive()).max(200)
});

router.put('/favorites', async (req, res, next) => {
  const parsed = putSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid input' });
  const ids = [...new Set(parsed.data.ids)];

  const client = await db.connect();
  try {
    await client.query('BEGIN');
    await client.query(
      'DELETE FROM favorites WHERE user_id = $1 AND property_id <> ALL($2::bigint[])',
      [req.user.id, ids]
    );
    await client.query(
      `INSERT INTO favorites (user_id, property_id)
       SELECT $1, id FROM properties WHERE id = ANY($2::bigint[]) AND status = 'approved'
       ON CONFLICT DO NOTHING`,
      [req.user.id, ids]
    );
    const saved = await currentIds(client, req.user.id);
    await client.query('COMMIT');
    res.json({ ids: saved });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
});


router.get('/listings', async (req, res, next) => {
  try {
    const r = await db.query(
      `SELECT p.id, p.title, n.name AS location, p.type, p.price, p.status, p.created_at
       FROM properties p JOIN neighborhoods n ON n.id = p.neighborhood_id
       WHERE p.user_id = $1 ORDER BY p.created_at DESC LIMIT 100`,
      [req.user.id]
    );
    res.json({ listings: r.rows.map((x) => ({ ...x, id: Number(x.id) })) });
  } catch (err) {
    next(err);
  }
});

router.get('/enquiries', async (req, res, next) => {
  try {
    const r = await db.query(
      `SELECT e.id, e.property_id, p.title AS property_title, e.message, e.created_at
       FROM enquiries e JOIN properties p ON p.id = e.property_id
       WHERE e.user_id = $1 ORDER BY e.created_at DESC LIMIT 100`,
      [req.user.id]
    );
    res.json({ enquiries: r.rows.map((x) => ({ ...x, id: Number(x.id), property_id: Number(x.property_id) })) });
  } catch (err) {
    next(err);
  }
});

router.delete('/listings/:id', async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid id' });

  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const found = await client.query(
      'SELECT status FROM properties WHERE id = $1 AND user_id = $2 FOR UPDATE',
      [id, req.user.id]
    );
    if (!found.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Listing not found' });
    }
    if (found.rows[0].status === 'approved') {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'Live listings cannot be deleted. Contact us to remove it.' });
    }
    await client.query('DELETE FROM enquiries WHERE property_id = $1', [id]);
    await client.query('DELETE FROM properties WHERE id = $1', [id]);
    await client.query('COMMIT');
    res.status(204).end();
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
});

module.exports = router;