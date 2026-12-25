import pool from "../config/db.js";

export async function createUsersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      full_name VARCHAR(100) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(30) NOT NULL DEFAULT 'roommate',
      profile_picture TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query(`
    ALTER TABLE users
    ADD COLUMN IF NOT EXISTS role VARCHAR(30) NOT NULL DEFAULT 'roommate'
  `);
  await pool.query(`
    ALTER TABLE users
    ADD COLUMN IF NOT EXISTS profile_picture TEXT
  `);
}

const PUBLIC_COLUMNS = "id, full_name, email, role, profile_picture, created_at";

export async function findByEmail(email) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  return result.rows[0];
}

export async function findById(id) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}

export async function createUser(
  fullName,
  email,
  passwordHash,
  role = "roommate",
  profilePicture = null,
) {
  const result = await pool.query(
    `INSERT INTO users (full_name, email, password_hash, role, profile_picture)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${PUBLIC_COLUMNS}`,
    [fullName, email, passwordHash, role, profilePicture],
  );
  return result.rows[0];
}

export async function updateUserProfile(userId, { fullName, profilePicture }) {
  const result = await pool.query(
    `UPDATE users
     SET full_name = $1,
         profile_picture = $2
     WHERE id = $3
     RETURNING ${PUBLIC_COLUMNS}`,
    [fullName, profilePicture, userId],
  );
  return result.rows[0];
}
