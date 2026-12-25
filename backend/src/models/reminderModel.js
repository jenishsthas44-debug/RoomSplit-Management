import pool from "../config/db.js";

export async function createBillRemindersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS bill_reminders (
      id SERIAL PRIMARY KEY,
      room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
      created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      bill_name VARCHAR(100) NOT NULL,
      amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
      repeat_type VARCHAR(30) NOT NULL DEFAULT 'Monthly',
      due_date DATE NOT NULL,
      is_completed BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function findReminderById(reminderId) {
  const result = await pool.query(
    `SELECT
       br.id,
       br.room_id,
       r.room_name,
       TRIM(r.room_code) AS room_code,
       br.created_by,
       u.full_name AS created_by_name,
       br.bill_name,
       br.amount::float8 AS amount,
       br.repeat_type,
       TO_CHAR(br.due_date, 'YYYY-MM-DD') AS due_date,
       br.is_completed,
       br.created_at,
       br.updated_at
     FROM bill_reminders br
     JOIN rooms r ON r.id = br.room_id
     JOIN users u ON u.id = br.created_by
     WHERE br.id = $1`,
    [reminderId],
  );
  return result.rows[0];
}

export async function getRemindersForUser(userId, roomId) {
  const params = [userId];
  const conditions = ["rm.user_id = $1"];

  if (roomId) {
    params.push(roomId);
    conditions.push(`br.room_id = $${params.length}`);
  }

  const result = await pool.query(
    `SELECT
       br.id,
       br.room_id,
       r.room_name,
       TRIM(r.room_code) AS room_code,
       rm.role AS my_role,
       br.created_by,
       u.full_name AS created_by_name,
       br.bill_name,
       br.amount::float8 AS amount,
       br.repeat_type,
       TO_CHAR(br.due_date, 'YYYY-MM-DD') AS due_date,
       br.is_completed,
       br.created_at,
       br.updated_at
     FROM bill_reminders br
     JOIN rooms r ON r.id = br.room_id
     JOIN room_members rm ON rm.room_id = br.room_id
     JOIN users u ON u.id = br.created_by
     WHERE ${conditions.join(" AND ")}
     ORDER BY br.is_completed ASC, br.due_date ASC, br.id DESC`,
    params,
  );
  return result.rows;
}

export async function createReminderRecord({
  roomId,
  createdBy,
  billName,
  amount,
  repeatType,
  dueDate,
}) {
  const result = await pool.query(
    `INSERT INTO bill_reminders (room_id, created_by, bill_name, amount, repeat_type, due_date)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id`,
    [roomId, createdBy, billName, amount, repeatType, dueDate],
  );
  return findReminderById(result.rows[0].id);
}

export async function updateReminderRecord(
  reminderId,
  { billName, amount, repeatType, dueDate, isCompleted },
) {
  await pool.query(
    `UPDATE bill_reminders
     SET bill_name = $1,
         amount = $2,
         repeat_type = $3,
         due_date = $4,
         is_completed = $5,
         updated_at = NOW()
     WHERE id = $6`,
    [billName, amount, repeatType, dueDate, Boolean(isCompleted), reminderId],
  );
  return findReminderById(reminderId);
}

export async function deleteReminderById(reminderId) {
  const result = await pool.query(
    "DELETE FROM bill_reminders WHERE id = $1 RETURNING id",
    [reminderId],
  );
  return result.rows[0];
}
