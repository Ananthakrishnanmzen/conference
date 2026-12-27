import bcrypt from 'bcryptjs';
import pool from './pool.js';

const CATEGORY_FEES = {
  UG: 500,
  PG: 750,
  'Research Scholar': 1200,
  Faculty: 1500,
  Industry: 2000,
};

async function seedDatabase() {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 1. Seed default Admin account
    const adminName = process.env.ADMIN_NAME || 'ICACET 2027 Conference Chair';
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@santhigiricollege.ac.in';
    const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMeAdmin@2027';
    const adminPhone = process.env.ADMIN_PHONE || '04862273006';

    const [existingAdmins] = await conn.query(
      'SELECT id FROM users WHERE email = ?',
      [adminEmail]
    );

    if (existingAdmins.length === 0) {
      const adminHash = await bcrypt.hash(adminPassword, 12);
      const [adminRes] = await conn.query(
        `INSERT INTO users (name, email, password_hash, phone, college, category, role)
         VALUES (?, ?, ?, ?, ?, 'Faculty', 'admin')`,
        [
          adminName,
          adminEmail,
          adminHash,
          adminPhone,
          'Shanthigiri College of Computer Sciences, Vazhithala',
        ]
      );
      await conn.query(
        'INSERT INTO submissions (user_id, abstract_status) VALUES (?, "Not Submitted")',
        [adminRes.insertId]
      );
      await conn.query(
        'INSERT INTO payments (user_id, amount_inr, payment_status) VALUES (?, 0, "Verified")',
        [adminRes.insertId]
      );
      console.log(`✅ Seeded Admin account: ${adminEmail}`);
    } else {
      console.log(`ℹ️  Admin account already exists: ${adminEmail}`);
    }

    // 2. Seed 3 realistic sample authors across Pending, Accepted, and Review-Ready stages
    const sampleAuthors = [
      {
        name: 'Ananya Nair',
        email: 'ananya.nair@example.edu',
        phone: '+91 98470 11223',
        college: 'Mahatma Gandhi University, Kottayam',
        category: 'PG',
        submission: {
          paper_title:
            'Federated Learning for Privacy-Preserving Medical Diagnostics in Rural Clinics',
          track: 'Track 1: Artificial Intelligence, Machine Learning & Data Science',
          abstract_url: '/api/uploads/file/sample-abstract-pending.pdf',
          abstract_filename: 'Ananya_Nair_FL_Abstract.pdf',
          abstract_status: 'Pending',
          full_paper_url: null,
          full_paper_filename: null,
          plagiarism_score: null,
          review_comments: null,
          camera_ready_url: null,
          camera_ready_filename: null,
        },
        payment: {
          payment_status: 'Unpaid',
          transaction_id: null,
          receipt_url: null,
          receipt_filename: null,
        },
      },
      {
        name: 'Dr. Rajeshwari Menon',
        email: 'rajeshwari.menon@example.edu',
        phone: '+91 94465 33445',
        college: 'Cochin University of Science and Technology (CUSAT)',
        category: 'Faculty',
        submission: {
          paper_title:
            'Lightweight Post-Quantum Cryptography Protocols for Smart Grid IoT Nodes',
          track: 'Track 3: Cybersecurity, Blockchain & Distributed Networks',
          abstract_url: '/api/uploads/file/sample-abstract-accepted.pdf',
          abstract_filename: 'Rajeshwari_PQC_Abstract.pdf',
          abstract_status: 'Accepted',
          full_paper_url: null,
          full_paper_filename: null,
          plagiarism_score: null,
          review_comments: null,
          camera_ready_url: null,
          camera_ready_filename: null,
        },
        payment: {
          payment_status: 'Pending Verification',
          transaction_id: 'UPI409827163542',
          receipt_url: '/api/uploads/file/sample-receipt-pending.png',
          receipt_filename: 'UPI_Receipt_Rajeshwari.png',
        },
      },
      {
        name: 'Karthik Krishnan',
        email: 'karthik.krishnan@example.edu',
        phone: '+91 97450 99887',
        college: 'NIT Calicut',
        category: 'Research Scholar',
        submission: {
          paper_title:
            'Energy-Aware Task Offloading in Multi-Access Edge Computing Using Deep Reinforcement Learning',
          track: 'Track 2: Cloud, Edge Computing & IoT Architectures',
          abstract_url: '/api/uploads/file/sample-abstract-review.pdf',
          abstract_filename: 'Karthik_MEC_Abstract.pdf',
          abstract_status: 'Accepted',
          full_paper_url: '/api/uploads/file/sample-fullpaper-review.pdf',
          full_paper_filename: 'Karthik_MEC_FullPaper.pdf',
          plagiarism_score: 7.4,
          review_comments:
            'Strong empirical evaluation and clear architecture diagram. Please expand Section IV to include latency variance across 50-node topologies and format references strictly in IEEE two-column style.',
          camera_ready_url: null,
          camera_ready_filename: null,
        },
        payment: {
          payment_status: 'Verified',
          transaction_id: 'UPI409827199001',
          receipt_url: '/api/uploads/file/sample-receipt-verified.pdf',
          receipt_filename: 'Karthik_Payment_Receipt.pdf',
        },
      },
    ];

    const defaultSampleHash = await bcrypt.hash('Author@2027', 12);

    for (const author of sampleAuthors) {
      const [exists] = await conn.query('SELECT id FROM users WHERE email = ?', [
        author.email,
      ]);
      if (exists.length > 0) {
        console.log(`ℹ️  Sample author already exists: ${author.email}`);
        continue;
      }

      const [userRes] = await conn.query(
        `INSERT INTO users (name, email, password_hash, phone, college, category, role)
         VALUES (?, ?, ?, ?, ?, ?, 'author')`,
        [
          author.name,
          author.email,
          defaultSampleHash,
          author.phone,
          author.college,
          author.category,
        ]
      );
      const userId = userRes.insertId;
      const sub = author.submission;

      await conn.query(
        `INSERT INTO submissions (
          user_id, paper_title, track, abstract_url, abstract_filename, abstract_status,
          full_paper_url, full_paper_filename, plagiarism_score, review_comments,
          camera_ready_url, camera_ready_filename
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          sub.paper_title,
          sub.track,
          sub.abstract_url,
          sub.abstract_filename,
          sub.abstract_status,
          sub.full_paper_url,
          sub.full_paper_filename,
          sub.plagiarism_score,
          sub.review_comments,
          sub.camera_ready_url,
          sub.camera_ready_filename,
        ]
      );

      const fee = CATEGORY_FEES[author.category] || 750;
      const pay = author.payment;
      await conn.query(
        `INSERT INTO payments (
          user_id, amount_inr, transaction_id, receipt_url, receipt_filename,
          payment_status, submitted_at, verified_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          fee,
          pay.transaction_id,
          pay.receipt_url,
          pay.receipt_filename,
          pay.payment_status,
          pay.transaction_id ? new Date() : null,
          pay.payment_status === 'Verified' ? new Date() : null,
        ]
      );
      console.log(`✅ Seeded sample author: ${author.email} (${sub.abstract_status})`);
    }

    await conn.commit();
    console.log('✅ Database seed complete.');
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

seedDatabase()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Failed to seed database:', err);
    process.exit(1);
  });
