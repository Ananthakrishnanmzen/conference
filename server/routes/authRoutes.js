import express from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import pool from '../db/pool.js';
import {
  requireAuth,
  signAuthToken,
  setAuthCookie,
  clearAuthCookie,
} from '../middleware/auth.js';
import {
  sendRegistrationEmail,
  sendPasswordResetEmail,
} from '../services/emailService.js';

const router = express.Router();

const CATEGORY_FEES = {
  UG: 500,
  PG: 750,
  'Research Scholar': 1200,
  Faculty: 1500,
  Industry: 2000,
};

const VALID_CATEGORIES = Object.keys(CATEGORY_FEES);

router.post('/register', async (req, res) => {
  const { name, email, phone, college, category, password } = req.body || {};

  if (!name?.trim() || !email?.trim() || !phone?.trim() || !college?.trim() || !password) {
    return res.status(400).json({ error: 'All registration fields are required.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const safeCategory = VALID_CATEGORIES.includes(category) ? category : 'PG';
  const feeInr = CATEGORY_FEES[safeCategory];

  const conn = await pool.getConnection();
  try {
    const [existing] = await conn.query('SELECT id FROM users WHERE email = ?', [
      normalizedEmail,
    ]);
    if (existing.length > 0) {
      return res
        .status(409)
        .json({ error: 'An account with this email is already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await conn.beginTransaction();
    const [userRes] = await conn.query(
      `INSERT INTO users (name, email, password_hash, phone, college, category, role)
       VALUES (?, ?, ?, ?, ?, ?, 'author')`,
      [
        name.trim(),
        normalizedEmail,
        passwordHash,
        phone.trim(),
        college.trim(),
        safeCategory,
      ]
    );

    const userId = userRes.insertId;

    await conn.query(
      'INSERT INTO submissions (user_id, abstract_status) VALUES (?, "Not Submitted")',
      [userId]
    );

    await conn.query(
      'INSERT INTO payments (user_id, amount_inr, payment_status) VALUES (?, ?, "Unpaid")',
      [userId, feeInr]
    );

    await conn.commit();

    const user = {
      id: userId,
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      college: college.trim(),
      category: safeCategory,
      role: 'author',
    };

    const token = signAuthToken(user);
    setAuthCookie(res, token);

    // Non-blocking email dispatch
    sendRegistrationEmail(user).catch((err) =>
      console.error('Registration email dispatch error:', err.message)
    );

    return res.status(201).json({ user, token });
  } catch (err) {
    await conn.rollback().catch(() => {});
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Registration failed. Please try again.' });
  } finally {
    conn.release();
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};

  if (!email?.trim() || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const [rows] = await pool.query(
      'SELECT id, name, email, password_hash, phone, college, category, role, created_at FROM users WHERE email = ?',
      [normalizedEmail]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const userRow = rows[0];
    const isMatch = await bcrypt.compare(password, userRow.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const { password_hash, ...user } = userRow;
    const token = signAuthToken(user);
    setAuthCookie(res, token);

    return res.json({ user, token });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  return res.json({ message: 'Logged out successfully.' });
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: req.user });
});

router.post('/forgot-password', async (req, res) => {
  const { email } = req.body || {};
  if (!email?.trim()) {
    return res.status(400).json({ error: 'Please provide your registered email address.' });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const [rows] = await pool.query(
      'SELECT id, name, email FROM users WHERE email = ?',
      [normalizedEmail]
    );

    if (rows.length > 0) {
      const user = rows[0];
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await pool.query(
        'UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?',
        [tokenHash, expiresAt, user.id]
      );

      await sendPasswordResetEmail(user, rawToken);
    }

    return res.json({
      message:
        'If an account exists for that email, a password reset link has been dispatched.',
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return res.status(500).json({ error: 'Unable to process password reset request.' });
  }
});

router.post('/reset-password', async (req, res) => {
  const { token, password } = req.body || {};
  if (!token || !password || password.length < 6) {
    return res
      .status(400)
      .json({ error: 'Valid reset token and password (min 6 chars) are required.' });
  }

  try {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const [rows] = await pool.query(
      'SELECT id FROM users WHERE reset_token = ? AND reset_token_expires > NOW()',
      [tokenHash]
    );

    if (rows.length === 0) {
      return res.status(400).json({ error: 'Reset link is invalid or has expired.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await pool.query(
      'UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?',
      [passwordHash, rows[0].id]
    );

    return res.json({ message: 'Password updated successfully. You may now log in.' });
  } catch (err) {
    console.error('Reset password error:', err);
    return res.status(500).json({ error: 'Failed to reset password.' });
  }
});

export default router;
