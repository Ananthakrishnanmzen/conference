import express from 'express';
import pool from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth);

router.get('/me', async (req, res) => {
  try {
    const [subRows] = await pool.query('SELECT * FROM submissions WHERE user_id = ?', [
      req.user.id,
    ]);
    const [payRows] = await pool.query('SELECT * FROM payments WHERE user_id = ?', [
      req.user.id,
    ]);

    return res.json({
      submission: subRows[0] || null,
      payment: payRows[0] || null,
    });
  } catch (err) {
    console.error('GET /submissions/me error:', err);
    return res.status(500).json({ error: 'Failed to load submission status.' });
  }
});

router.post('/abstract', async (req, res) => {
  const { paper_title, track, abstract_url, abstract_filename } = req.body || {};

  if (!paper_title?.trim() || !track?.trim() || !abstract_url || !abstract_filename) {
    return res.status(400).json({
      error: 'Paper title, conference track, and abstract file are required.',
    });
  }

  try {
    await pool.query(
      `UPDATE submissions
       SET paper_title = ?, track = ?, abstract_url = ?, abstract_filename = ?, abstract_status = 'Pending'
       WHERE user_id = ?`,
      [paper_title.trim(), track.trim(), abstract_url, abstract_filename, req.user.id]
    );

    const [updated] = await pool.query('SELECT * FROM submissions WHERE user_id = ?', [
      req.user.id,
    ]);
    return res.json({ submission: updated[0] });
  } catch (err) {
    console.error('POST /submissions/abstract error:', err);
    return res.status(500).json({ error: 'Failed to save abstract submission.' });
  }
});

router.post('/full-paper', async (req, res) => {
  const { full_paper_url, full_paper_filename } = req.body || {};

  if (!full_paper_url || !full_paper_filename) {
    return res.status(400).json({ error: 'Full paper file URL and filename are required.' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT abstract_status FROM submissions WHERE user_id = ?',
      [req.user.id]
    );
    const submission = rows[0];

    if (!submission || submission.abstract_status !== 'Accepted') {
      return res.status(403).json({
        error: 'Forbidden: Full paper upload is locked until your abstract is Accepted.',
      });
    }

    await pool.query(
      'UPDATE submissions SET full_paper_url = ?, full_paper_filename = ? WHERE user_id = ?',
      [full_paper_url, full_paper_filename, req.user.id]
    );

    const [updated] = await pool.query('SELECT * FROM submissions WHERE user_id = ?', [
      req.user.id,
    ]);
    return res.json({ submission: updated[0] });
  } catch (err) {
    console.error('POST /submissions/full-paper error:', err);
    return res.status(500).json({ error: 'Failed to save full paper.' });
  }
});

router.post('/camera-ready', async (req, res) => {
  const { camera_ready_url, camera_ready_filename } = req.body || {};

  if (!camera_ready_url || !camera_ready_filename) {
    return res
      .status(400)
      .json({ error: 'Camera-ready file URL and filename are required.' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT review_comments FROM submissions WHERE user_id = ?',
      [req.user.id]
    );
    const submission = rows[0];

    if (!submission || !submission.review_comments || !submission.review_comments.trim()) {
      return res.status(403).json({
        error:
          'Forbidden: Camera-ready upload is locked until reviewer comments are posted.',
      });
    }

    await pool.query(
      'UPDATE submissions SET camera_ready_url = ?, camera_ready_filename = ? WHERE user_id = ?',
      [camera_ready_url, camera_ready_filename, req.user.id]
    );

    const [updated] = await pool.query('SELECT * FROM submissions WHERE user_id = ?', [
      req.user.id,
    ]);
    return res.json({ submission: updated[0] });
  } catch (err) {
    console.error('POST /submissions/camera-ready error:', err);
    return res.status(500).json({ error: 'Failed to save camera-ready paper.' });
  }
});

export default router;
