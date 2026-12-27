import express from 'express';
import pool from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth);

router.post('/submit', async (req, res) => {
  const { transaction_id, receipt_url, receipt_filename } = req.body || {};

  if (!transaction_id?.trim() || !receipt_url || !receipt_filename) {
    return res.status(400).json({
      error: 'Transaction / UTR ID and payment receipt upload are required.',
    });
  }

  try {
    await pool.query(
      `UPDATE payments
       SET transaction_id = ?, receipt_url = ?, receipt_filename = ?,
           payment_status = 'Pending Verification', admin_note = NULL,
           submitted_at = NOW(), verified_at = NULL
       WHERE user_id = ?`,
      [transaction_id.trim(), receipt_url, receipt_filename, req.user.id]
    );

    const [updated] = await pool.query('SELECT * FROM payments WHERE user_id = ?', [
      req.user.id,
    ]);
    return res.json({ payment: updated[0] });
  } catch (err) {
    console.error('POST /payments/submit error:', err);
    return res.status(500).json({ error: 'Failed to submit payment proof.' });
  }
});

export default router;
