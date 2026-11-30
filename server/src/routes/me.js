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

module.exports = router;