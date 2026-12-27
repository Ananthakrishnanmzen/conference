import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import { buildPoolConfig } from './pool.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function initDatabase() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = await fs.readFile(schemaPath, 'utf8');

  const config = buildPoolConfig({ multipleStatements: true });
  const targetDb = config.database;

  // Ensure database exists when running locally on MySQL
  if (targetDb) {
    const { database, ...serverConfig } = config;
    try {
      const rootConn = await mysql.createConnection(serverConfig);
      await rootConn.query(
        `CREATE DATABASE IF NOT EXISTS \`${targetDb}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
      await rootConn.end();
    } catch (err) {
      // On managed TiDB Cloud, database may already exist or user may lack CREATE DATABASE privilege
      console.warn(`Note during CREATE DATABASE check: ${err.message}`);
    }
  }

  const conn = await mysql.createConnection(config);
  try {
    await conn.query(schemaSql);
    console.log('✅ Database schema initialized successfully.');
  } finally {
    await conn.end();
  }
}

initDatabase()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Failed to initialize database:', err);
    process.exit(1);
  });
