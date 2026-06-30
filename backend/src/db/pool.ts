import { Pool } from 'pg';

// Єдиний пул з'єднань для всього застосунку.
// DATABASE_URL береться з .env — формат:
// postgresql://app:app_password@localhost:5432/appdb
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on('error', (err) => {
  console.error('Unexpected DB pool error:', err);
});
