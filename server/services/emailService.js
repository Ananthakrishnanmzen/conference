import nodemailer from 'nodemailer';
import pool from '../db/pool.js';

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const SMTP_FROM =
  process.env.SMTP_FROM ||
  'ICACET 2027 Santhigiri College of Computer Sciences <icacet2027@santhigiricollege.ac.in>';

function createTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    return null;
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: Number(SMTP_PORT) === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
}

function wrapEmailTemplate(title, bodyHtml) {
  return `
    <div style="font-family: Inter, Arial, sans-serif; background:#F8FAFC; padding:24px; color:#0F172A;">
      <div style="max-width:600px; margin:0 auto; background:#FFFFFF; border:1px solid #E2E8F0; border-radius:8px; overflow:hidden;">
        <div style="background:#0B1F3A; padding:20px 24px; border-bottom:4px solid #C89B3C;">
          <div style="color:#DFB65B; font-size:12px; letter-spacing:1.2px; text-transform:uppercase; font-weight:700;">
            11th International Conference on Advanced Computing & Emerging Technologies
          </div>
          <h1 style="color:#FFFFFF; margin:6px 0 0; font-size:20px;">ICACET 2027 — ${title}</h1>
        </div>
        <div style="padding:24px; line-height:1.6; font-size:14px;">
          ${bodyHtml}
        </div>
        <div style="background:#F8FAFC; padding:16px 24px; border-top:1px solid #E2E8F0; font-size:12px; color:#475569;">
          <strong>Department of Computer Science, Santhigiri College of Computer Sciences</strong><br/>
          Vazhithala P.O., Thodupuzha, Idukki Dt., Kerala — 685583<br/>
          Email: office@santhigiricollege.ac.in | Phone: 04862 273006
        </div>
      </div>
    </div>
  `;
}

async function dispatchEmail({ to, eventType, subject, html, text }) {
  const transporter = createTransporter();

  if (!transporter) {
    console.log('\n================ [DEV EMAIL LOG] ================');
    console.log(`To:      ${to}`);
    console.log(`Event:   ${eventType}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body:\n${text}`);
    console.log('=================================================\n');

    try {
      await pool.query(
        'INSERT INTO email_logs (recipient_email, event_type, subject, status) VALUES (?, ?, ?, ?)',
        [to, eventType, subject, 'logged_dev']
      );
    } catch (dbErr) {
      console.error('Failed to record dev email_log:', dbErr.message);
    }
    return { status: 'logged_dev' };
  }

  try {
    await transporter.sendMail({
      from: SMTP_FROM,
      to,
      subject,
      text,
      html,
    });
    await pool.query(
      'INSERT INTO email_logs (recipient_email, event_type, subject, status) VALUES (?, ?, ?, ?)',
      [to, eventType, subject, 'sent']
    );
    return { status: 'sent' };
  } catch (err) {
    console.error(`SMTP Error (${eventType} -> ${to}):`, err.message);
    try {
      await pool.query(
        'INSERT INTO email_logs (recipient_email, event_type, subject, status, error_message) VALUES (?, ?, ?, ?, ?)',
        [to, eventType, subject, 'failed', err.message]
      );
    } catch (dbErr) {
      console.error('Failed to record failed email_log:', dbErr.message);
    }
    return { status: 'failed', error: err.message };
  }
}

export async function sendRegistrationEmail(user) {
  const portalUrl = `${CLIENT_URL}/#submit`;
  const subject = 'Welcome to ICACET 2027 — Author Registration Confirmed';
  const text = [
    `Dear ${user.name},`,
    '',
    'Your author account for ICACET 2027 (Santhigiri College of Computer Sciences, Vazhithala) is confirmed.',
    `Author ID: ICACET-${String(user.id).padStart(4, '0')}`,
    `Registered Email: ${user.email}`,
    `Category: ${user.category}`,
    `Portal Link: ${portalUrl}`,
    '',
    'For your security, passwords are never emailed. If you ever forget your password, use the "Forgot Password" option on the portal login tab.',
  ].join('\n');

  const html = wrapEmailTemplate(
    'Registration Confirmed',
    `
      <p>Dear <strong>${user.name}</strong>,</p>
      <p>Thank you for registering for <strong>ICACET 2027</strong> hosted by Santhigiri College of Computer Sciences, Vazhithala.</p>
      <table style="width:100%; border-collapse:collapse; margin:16px 0; font-size:13px;">
        <tr><td style="padding:8px; border:1px solid #E2E8F0; background:#F8FAFC;"><strong>Author ID</strong></td><td style="padding:8px; border:1px solid #E2E8F0;">ICACET-${String(user.id).padStart(4, '0')}</td></tr>
        <tr><td style="padding:8px; border:1px solid #E2E8F0; background:#F8FAFC;"><strong>Login Email</strong></td><td style="padding:8px; border:1px solid #E2E8F0;">${user.email}</td></tr>
        <tr><td style="padding:8px; border:1px solid #E2E8F0; background:#F8FAFC;"><strong>Category</strong></td><td style="padding:8px; border:1px solid #E2E8F0;">${user.category}</td></tr>
      </table>
      <p>You can sign in to submit your abstract and manage your registration anytime:</p>
      <p><a href="${portalUrl}" style="display:inline-block; background:#0B1F3A; color:#FFFFFF; padding:10px 18px; text-decoration:none; border-radius:6px; font-weight:600;">Open Author Portal</a></p>
      <p style="font-size:12px; color:#64748B;">For security, your password is never sent via email. Use "Forgot Password" on the login form if you need to reset it.</p>
    `
  );

  return dispatchEmail({
    to: user.email,
    eventType: 'registration_confirmation',
    subject,
    html,
    text,
  });
}

export async function sendPasswordResetEmail(user, resetToken) {
  const resetUrl = `${CLIENT_URL}/reset-password?token=${encodeURIComponent(resetToken)}`;
  const subject = 'ICACET 2027 — Password Reset Request';
  const text = [
    `Dear ${user.name},`,
    '',
    'We received a request to reset your ICACET 2027 portal password.',
    `Reset your password (valid for 1 hour): ${resetUrl}`,
    '',
    'If you did not request this, you can safely ignore this email.',
  ].join('\n');

  const html = wrapEmailTemplate(
    'Password Reset',
    `
      <p>Dear <strong>${user.name}</strong>,</p>
      <p>We received a request to reset the password for your ICACET 2027 portal account. This link is valid for <strong>1 hour</strong>.</p>
      <p><a href="${resetUrl}" style="display:inline-block; background:#C89B3C; color:#0B1F3A; padding:10px 18px; text-decoration:none; border-radius:6px; font-weight:700;">Reset Password</a></p>
      <p style="font-size:12px; color:#64748B;">If you did not request a password reset, please ignore this email.</p>
    `
  );

  return dispatchEmail({
    to: user.email,
    eventType: 'password_reset',
    subject,
    html,
    text,
  });
}

export async function sendAbstractStatusEmail(user, submission) {
  const dashboardUrl = `${CLIENT_URL}/dashboard`;
  const isAccepted = submission.abstract_status === 'Accepted';
  const subject = `ICACET 2027 — Abstract ${submission.abstract_status}: ${submission.paper_title || 'Your Submission'}`;
  const text = [
    `Dear ${user.name},`,
    '',
    `Your abstract "${submission.paper_title || 'Untitled'}" has been marked as: ${submission.abstract_status}.`,
    isAccepted
      ? `Full Paper upload is now unlocked in your Author Dashboard (Deadline: ${submission.full_paper_deadline}).`
      : 'Please check your Author Dashboard for further details or to submit a revised abstract.',
    `Dashboard: ${dashboardUrl}`,
  ].join('\n');

  const html = wrapEmailTemplate(
    `Abstract ${submission.abstract_status}`,
    `
      <p>Dear <strong>${user.name}</strong>,</p>
      <p>The review committee has updated the status of your abstract:</p>
      <p><strong>Paper Title:</strong> ${submission.paper_title || 'Untitled'}<br/>
      <strong>Status:</strong> <span style="color:${isAccepted ? '#15803D' : '#B91C1C'}; font-weight:700;">${submission.abstract_status}</span></p>
      ${
        isAccepted
          ? `<p>Congratulations! <strong>Full Paper upload is now unlocked</strong> in your Author Dashboard. Please submit your full paper before <strong>${submission.full_paper_deadline}</strong>.</p>`
          : `<p>Unfortunately, your abstract was not accepted in its current form. You may review the guidelines and submit a revised abstract in your Author Dashboard.</p>`
      }
      <p><a href="${dashboardUrl}" style="display:inline-block; background:#0B1F3A; color:#FFFFFF; padding:10px 18px; text-decoration:none; border-radius:6px; font-weight:600;">Go to Author Dashboard</a></p>
    `
  );

  return dispatchEmail({
    to: user.email,
    eventType: `abstract_${submission.abstract_status.toLowerCase()}`,
    subject,
    html,
    text,
  });
}

export async function sendReviewFeedbackEmail(user, submission) {
  const dashboardUrl = `${CLIENT_URL}/dashboard`;
  const subject = `ICACET 2027 — Review Feedback & Camera-Ready Unlocked`;
  const text = [
    `Dear ${user.name},`,
    '',
    `Review feedback and plagiarism check results are now available for "${submission.paper_title || 'Your Paper'}".`,
    `Plagiarism Score: ${submission.plagiarism_score ?? 'N/A'}%`,
    `Reviewer Comments: ${submission.review_comments}`,
    '',
    `Camera-Ready upload is now unlocked in your Author Dashboard: ${dashboardUrl}`,
  ].join('\n');

  const html = wrapEmailTemplate(
    'Review Feedback Ready',
    `
      <p>Dear <strong>${user.name}</strong>,</p>
      <p>The reviewer comments and plagiarism screening report for <strong>${submission.paper_title || 'your paper'}</strong> have been posted:</p>
      <div style="background:#F8FAFC; border-left:4px solid #C89B3C; padding:12px 16px; margin:16px 0;">
        <p style="margin:0 0 8px;"><strong>Plagiarism Score:</strong> ${submission.plagiarism_score ?? 'N/A'}%</p>
        <p style="margin:0;"><strong>Reviewer Notes:</strong><br/>${submission.review_comments}</p>
      </div>
      <p>Your <strong>Camera-Ready Copy</strong> upload stage is now unlocked. Please address the comments and upload your final manuscript.</p>
      <p><a href="${dashboardUrl}" style="display:inline-block; background:#0B1F3A; color:#FFFFFF; padding:10px 18px; text-decoration:none; border-radius:6px; font-weight:600;">Upload Camera-Ready Copy</a></p>
    `
  );

  return dispatchEmail({
    to: user.email,
    eventType: 'review_feedback_posted',
    subject,
    html,
    text,
  });
}

export async function sendPaymentVerificationEmail(user, payment) {
  const dashboardUrl = `${CLIENT_URL}/dashboard`;
  const isVerified = payment.payment_status === 'Verified';
  const subject = `ICACET 2027 — Registration Payment ${payment.payment_status}`;
  const text = [
    `Dear ${user.name},`,
    '',
    `Your registration payment (INR ${payment.amount_inr}, UTR: ${payment.transaction_id || 'N/A'}) has been marked as: ${payment.payment_status}.`,
    payment.admin_note ? `Note: ${payment.admin_note}` : '',
    `Dashboard: ${dashboardUrl}`,
  ]
    .filter(Boolean)
    .join('\n');

  const html = wrapEmailTemplate(
    `Payment ${payment.payment_status}`,
    `
      <p>Dear <strong>${user.name}</strong>,</p>
      <p>Your ICACET 2027 registration payment status has been updated:</p>
      <p><strong>Amount:</strong> INR ${payment.amount_inr}<br/>
      <strong>Transaction / UTR ID:</strong> ${payment.transaction_id || 'N/A'}<br/>
      <strong>Status:</strong> <span style="color:${isVerified ? '#15803D' : '#B91C1C'}; font-weight:700;">${payment.payment_status}</span></p>
      ${payment.admin_note ? `<p><strong>Admin Note:</strong> ${payment.admin_note}</p>` : ''}
      <p><a href="${dashboardUrl}" style="display:inline-block; background:#0B1F3A; color:#FFFFFF; padding:10px 18px; text-decoration:none; border-radius:6px; font-weight:600;">View Payment Status</a></p>
    `
  );

  return dispatchEmail({
    to: user.email,
    eventType: `payment_${payment.payment_status.toLowerCase()}`,
    subject,
    html,
    text,
  });
}
