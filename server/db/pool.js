import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load root .env first, then server/.env if present
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const databaseUrl =
  process.env.DATABASE_URL || 'mysql://root:password@localhost:3306/icacet_2027';

const useSsl = String(process.env.DB_SSL || '').toLowerCase() === 'true';

export function buildPoolConfig(extra = {}) {
  const url = new URL(databaseUrl);
  const config = {
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, ''),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4',
    ...extra,
  };

  if (useSsl) {
    config.ssl = {
      minVersion: 'TLSv1.2',
      rejectUnauthorized: true,
    };
  } else {
    // Allow MySQL 8 caching_sha2_password on localhost without TLS
    config.allowPublicKeyRetrieval = true;
  }

  return config;
}

const pool = mysql.createPool(buildPoolConfig());

export default pool;
