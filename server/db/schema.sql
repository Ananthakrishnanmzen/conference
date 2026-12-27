CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(191) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  college VARCHAR(200) NOT NULL,
  category ENUM('UG', 'PG', 'Research Scholar', 'Faculty', 'Industry') NOT NULL DEFAULT 'PG',
  role ENUM('author', 'admin') NOT NULL DEFAULT 'author',
  reset_token VARCHAR(255) NULL,
  reset_token_expires DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS submissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  paper_title VARCHAR(300) DEFAULT '',
  track VARCHAR(150) DEFAULT '',
  abstract_url TEXT NULL,
  abstract_filename VARCHAR(255) NULL,
  abstract_status ENUM('Not Submitted', 'Pending', 'Accepted', 'Rejected') NOT NULL DEFAULT 'Not Submitted',
  full_paper_url TEXT NULL,
  full_paper_filename VARCHAR(255) NULL,
  full_paper_deadline DATE DEFAULT '2027-02-20',
  plagiarism_score DECIMAL(5,2) NULL,
  review_comments TEXT NULL,
  camera_ready_url TEXT NULL,
  camera_ready_filename VARCHAR(255) NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_sub_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  amount_inr INT NOT NULL DEFAULT 750,
  transaction_id VARCHAR(120) NULL,
  receipt_url TEXT NULL,
  receipt_filename VARCHAR(255) NULL,
  payment_status ENUM('Unpaid', 'Pending Verification', 'Verified', 'Rejected') NOT NULL DEFAULT 'Unpaid',
  admin_note VARCHAR(255) NULL,
  submitted_at TIMESTAMP NULL,
  verified_at TIMESTAMP NULL,
  CONSTRAINT fk_pay_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS email_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  recipient_email VARCHAR(191) NOT NULL,
  event_type VARCHAR(80) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  status ENUM('sent', 'logged_dev', 'failed') NOT NULL DEFAULT 'sent',
  error_message TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
