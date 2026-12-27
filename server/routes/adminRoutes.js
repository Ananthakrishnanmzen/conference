import express from 'express';
import pool from '../db/pool.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import {
  sendAbstractStatusEmail,
  sendReviewFeedbackEmail,
  sendPaymentVerificationEmail,
} from '../services/emailService.js';

const router = express.Router();
router.use(requireAuth, requireAdmin);

router.get('/overview', async (req, res) => {
  const { status, payment, search } = req.query;

  try {
    const [kpiRows] = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role = 'author') AS totalParticipants,
        (SELECT COUNT(*) FROM submissions s JOIN users u ON u.id = s.user_id WHERE u.role = 'author' AND s.abstract_status = 'Pending') AS pendingAbstracts,
        (SELECT COUNT(*) FROM submissions s JOIN users u ON u.id = s.user_id WHERE u.role = 'author' AND s.abstract_status = 'Accepted') AS acceptedAbstracts,
        (SELECT COUNT(*) FROM payments p JOIN users u ON u.id = p.user_id WHERE u.role = 'author' AND p.payment_status = 'Pending Verification') AS pendingPayments
    `);

    const conditions = ["u.role = 'author'"];
    const params = [];

    if (status && status !== 'All') {
      conditions.push('s.abstract_status = ?');
      params.push(status);
    }

    if (payment && payment !== 'All') {
      conditions.push('p.payment_status = ?');
      params.push(payment);
    }

    if (search && search.trim()) {
      const term = `%${search.trim()}%`;
      conditions.push(
        '(u.name LIKE ? OR u.email LIKE ? OR u.college LIKE ? OR s.paper_title LIKE ?)'
      );
      params.push(term, term, term, term);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const [participants] = await pool.query(
      `
      SELECT
        u.id AS user_id,
        u.name,
        u.email,
        u.phone,
        u.college,
        u.category,
        u.created_at,
        s.id AS submission_id,
        s.paper_title,
        s.track,
        s.abstract_url,
        s.abstract_filename,
        s.abstract_status,
        s.full_paper_url,
        s.full_paper_filename,
        s.full_paper_deadline,
        s.plagiarism_score,
        s.review_comments,
        s.camera_ready_url,
        s.camera_ready_filename,
        s.updated_at,
        p.amount_inr,
        p.transaction_id,
        p.receipt_url,
        p.receipt_filename,
        p.payment_status,
        p.admin_note,
        p.submitted_at,
        p.verified_at
      FROM users u
      LEFT JOIN submissions s ON s.user_id = u.id
      LEFT JOIN payments p ON p.user_id = u.id
      ${whereClause}
      ORDER BY u.created_at DESC
    `,
      params
    );

    return res.json({
      kpis: kpiRows[0],
      participants,
    });
  } catch (err) {
    console.error('GET /admin/overview error:', err);
    return res.status(500).json({ error: 'Failed to load admin overview.' });
  }
});

router.patch('/submissions/:id/status', async (req, res) => {
  const { id } = req.params;
  const { abstract_status, full_paper_deadline } = req.body || {};

  if (!['Pending', 'Accepted', 'Rejected'].includes(abstract_status)) {
    return res.status(400).json({ error: 'Invalid abstract status.' });
  }

  try {
    if (full_paper_deadline) {
      await pool.query(
        'UPDATE submissions SET abstract_status = ?, full_paper_deadline = ? WHERE id = ?',
        [abstract_status, full_paper_deadline, id]
      );
    } else {
      await pool.query('UPDATE submissions SET abstract_status = ? WHERE id = ?', [
        abstract_status,
        id,
      ]);
    }

    const [rows] = await pool.query(
      `SELECT s.*, u.name, u.email
       FROM submissions s
       JOIN users u ON u.id = s.user_id
       WHERE s.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Submission not found.' });
    }

    const row = rows[0];
    if (abstract_status === 'Accepted' || abstract_status === 'Rejected') {
      await sendAbstractStatusEmail({ name: row.name, email: row.email }, row);
    }

    return res.json({ submission: row });
  } catch (err) {
    console.error('PATCH /admin/submissions/:id/status error:', err);
    return res.status(500).json({ error: 'Failed to update abstract status.' });
  }
});

router.patch('/submissions/:id/review', async (req, res) => {
  const { id } = req.params;
  const { plagiarism_score, review_comments } = req.body || {};

  if (
    plagiarism_score === undefined ||
    plagiarism_score === null ||
    plagiarism_score === '' ||
    !review_comments?.trim()
  ) {
    return res.status(400).json({
      error: 'Both plagiarism score and reviewer comments are required.',
    });
  }

  const numericScore = Number(plagiarism_score);
  if (Number.isNaN(numericScore) || numericScore < 0 || numericScore > 100) {
    return res
      .status(400)
      .json({ error: 'Plagiarism score must be a number between 0 and 100.' });
  }

  try {
    await pool.query(
      'UPDATE submissions SET plagiarism_score = ?, review_comments = ? WHERE id = ?',
      [numericScore, review_comments.trim(), id]
    );

    const [rows] = await pool.query(
      `SELECT s.*, u.name, u.email
       FROM submissions s
       JOIN users u ON u.id = s.user_id
       WHERE s.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Submission not found.' });
    }

    const row = rows[0];
    await sendReviewFeedbackEmail({ name: row.name, email: row.email }, row);

    return res.json({ submission: row });
  } catch (err) {
    console.error('PATCH /admin/submissions/:id/review error:', err);
    return res.status(500).json({ error: 'Failed to save review feedback.' });
  }
});

router.patch('/payments/:userId/verify', async (req, res) => {
  const { userId } = req.params;
  const { payment_status, admin_note } = req.body || {};

  if (!['Verified', 'Rejected'].includes(payment_status)) {
    return res
      .status(400)
      .json({ error: 'Payment status must be Verified or Rejected.' });
  }

  try {
    await pool.query(
      `UPDATE payments
       SET payment_status = ?, admin_note = ?, verified_at = NOW()
       WHERE user_id = ?`,
      [payment_status, admin_note?.trim() || null, userId]
    );

    const [rows] = await pool.query(
      `SELECT p.*, u.name, u.email
       FROM payments p
       JOIN users u ON u.id = p.user_id
       WHERE p.user_id = ?`,
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Payment record not found.' });
    }

    const row = rows[0];
    await sendPaymentVerificationEmail({ name: row.name, email: row.email }, row);

    return res.json({ payment: row });
  } catch (err) {
    console.error('PATCH /admin/payments/:userId/verify error:', err);
    return res.status(500).json({ error: 'Failed to update payment status.' });
  }
});

router.get('/email-logs', async (_req, res) => {
  try {
    const [logs] = await pool.query(
      'SELECT * FROM email_logs ORDER BY created_at DESC LIMIT 50'
    );
    return res.json({ logs });
  } catch (err) {
    console.error('GET /admin/email-logs error:', err);
    return res.status(500).json({ error: 'Failed to fetch email logs.' });
  }
});

export default router;
