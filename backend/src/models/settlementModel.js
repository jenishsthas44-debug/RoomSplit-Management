import pool from "../config/db.js";

export async function createSettlementsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS settlements (
      id SERIAL PRIMARY KEY,
      room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
      from_user INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      to_user INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
      payment_method VARCHAR(30) NOT NULL DEFAULT 'eSewa',
      status VARCHAR(20) NOT NULL DEFAULT 'Pending'
        CHECK (status IN ('Pending', 'Paid')),
      settled_on DATE NOT NULL DEFAULT CURRENT_DATE,
      notes TEXT NOT NULL DEFAULT '',
      proof_url TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function findSettlementById(settlementId) {
  const result = await pool.query(
    `SELECT
       s.id,
       s.room_id,
       r.room_name,
       TRIM(r.room_code) AS room_code,
       s.from_user,
       sender.full_name AS from_user_name,
       sender.profile_picture AS from_user_picture,
       s.to_user,
       recipient.full_name AS to_user_name,
       recipient.profile_picture AS to_user_picture,
       s.amount::float8 AS amount,
       s.payment_method,
       s.status,
       TO_CHAR(s.settled_on, 'YYYY-MM-DD') AS settled_on,
       s.notes,
       s.proof_url,
       s.created_at,
       s.updated_at
     FROM settlements s
     JOIN rooms r ON r.id = s.room_id
     JOIN users sender ON sender.id = s.from_user
     JOIN users recipient ON recipient.id = s.to_user
     WHERE s.id = $1`,
    [settlementId],
  );
  return result.rows[0];
}

export async function getSettlementsForUser(userId, filters = {}) {
  const params = [userId];
  const conditions = ["rm.user_id = $1"];

  if (filters.roomId) {
    params.push(filters.roomId);
    conditions.push(`s.room_id = $${params.length}`);
  }
  if (filters.status) {
    params.push(filters.status);
    conditions.push(`s.status = $${params.length}`);
  }

  const result = await pool.query(
    `SELECT
       s.id,
       s.room_id,
       r.room_name,
       TRIM(r.room_code) AS room_code,
       rm.role AS my_role,
       s.from_user,
       sender.full_name AS from_user_name,
       s.to_user,
       recipient.full_name AS to_user_name,
       s.amount::float8 AS amount,
       s.payment_method,
       s.status,
       TO_CHAR(s.settled_on, 'YYYY-MM-DD') AS settled_on,
       s.notes,
       s.proof_url,
       s.created_at,
       s.updated_at
     FROM settlements s
     JOIN rooms r ON r.id = s.room_id
     JOIN room_members rm ON rm.room_id = s.room_id
     JOIN users sender ON sender.id = s.from_user
     JOIN users recipient ON recipient.id = s.to_user
     WHERE ${conditions.join(" AND ")}
     ORDER BY s.settled_on DESC, s.id DESC`,
    params,
  );
  return result.rows;
}

export async function createSettlementRecord({
  roomId,
  fromUser,
  toUser,
  amount,
  paymentMethod,
  status,
  settledOn,
  notes = "",
  proofUrl = null,
}) {
  const result = await pool.query(
    `INSERT INTO settlements (
       room_id, from_user, to_user, amount, payment_method, status, settled_on, notes, proof_url
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id`,
    [roomId, fromUser, toUser, amount, paymentMethod, status, settledOn, notes, proofUrl],
  );
  return findSettlementById(result.rows[0].id);
}

export async function updateSettlementRecord(
  settlementId,
  { fromUser, toUser, amount, paymentMethod, status, settledOn, notes = "", proofUrl },
) {
  await pool.query(
    `UPDATE settlements
     SET from_user = $1,
         to_user = $2,
         amount = $3,
         payment_method = $4,
         status = $5,
         settled_on = $6,
         notes = $7,
         proof_url = COALESCE($8, proof_url),
         updated_at = NOW()
     WHERE id = $9`,
    [fromUser, toUser, amount, paymentMethod, status, settledOn, notes, proofUrl ?? null, settlementId],
  );
  return findSettlementById(settlementId);
}

export async function deleteSettlementById(settlementId) {
  const result = await pool.query(
    "DELETE FROM settlements WHERE id = $1 RETURNING id",
    [settlementId],
  );
  return result.rows[0];
}
