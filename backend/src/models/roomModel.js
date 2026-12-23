import pool from "../config/db.js";

export async function createRoomsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS rooms (
      id SERIAL PRIMARY KEY,
      room_name VARCHAR(100) NOT NULL,
      room_code CHAR(6) UNIQUE NOT NULL,
      created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function createRoomMembersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS room_members (
      id SERIAL PRIMARY KEY,
      room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role VARCHAR(20) NOT NULL DEFAULT 'member'
        CHECK (role IN ('admin', 'member')),
      joined_on TIMESTAMP NOT NULL DEFAULT NOW(),
      UNIQUE (room_id, user_id)
    )
  `);
}

export async function findRoomByCode(roomCode) {
  const result = await pool.query(
    `SELECT id, room_name, TRIM(room_code) AS room_code, created_by, created_at
     FROM rooms
     WHERE TRIM(room_code) = $1`,
    [roomCode],
  );
  return result.rows[0];
}

export async function findRoomById(roomId) {
  const result = await pool.query(
    `SELECT id, room_name, TRIM(room_code) AS room_code, created_by, created_at
     FROM rooms
     WHERE id = $1`,
    [roomId],
  );
  return result.rows[0];
}

export async function findMembership(roomId, userId) {
  const result = await pool.query(
    `SELECT id, room_id, user_id, role, joined_on
     FROM room_members
     WHERE room_id = $1 AND user_id = $2`,
    [roomId, userId],
  );
  return result.rows[0];
}

export async function createRoomWithAdmin(roomName, roomCode, userId) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const roomResult = await client.query(
      `INSERT INTO rooms (room_name, room_code, created_by)
       VALUES ($1, $2, $3)
       RETURNING id, room_name, TRIM(room_code) AS room_code, created_by, created_at`,
      [roomName, roomCode, userId],
    );
    const room = roomResult.rows[0];

    const memberResult = await client.query(
      `INSERT INTO room_members (room_id, user_id, role)
       VALUES ($1, $2, 'admin')
       RETURNING id, room_id, user_id, role, joined_on`,
      [room.id, userId],
    );

    await client.query("COMMIT");
    return { ...room, role: memberResult.rows[0].role };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function addRoomMember(roomId, userId, role = "member") {
  const result = await pool.query(
    `INSERT INTO room_members (room_id, user_id, role)
     VALUES ($1, $2, $3)
     RETURNING id, room_id, user_id, role, joined_on`,
    [roomId, userId, role],
  );
  return result.rows[0];
}

export async function getUserRooms(userId) {
  const result = await pool.query(
    `SELECT
       r.id,
       r.room_name,
       TRIM(r.room_code) AS room_code,
       r.created_by,
       r.created_at,
       rm.role,
       rm.joined_on,
       (SELECT COUNT(*)::int FROM room_members rm2 WHERE rm2.room_id = r.id) AS member_count
     FROM room_members rm
     JOIN rooms r ON r.id = rm.room_id
     WHERE rm.user_id = $1
     ORDER BY rm.joined_on DESC`,
    [userId],
  );
  return result.rows;
}

export async function getRoomMembers(roomId) {
  const result = await pool.query(
    `SELECT
       u.id,
       u.full_name,
       u.email,
       u.profile_picture,
       rm.role,
       rm.joined_on
     FROM room_members rm
     JOIN users u ON u.id = rm.user_id
     WHERE rm.room_id = $1
     ORDER BY rm.joined_on ASC`,
    [roomId],
  );
  return result.rows;
}

export async function updateRoomName(roomId, roomName) {
  const result = await pool.query(
    `UPDATE rooms
     SET room_name = $1
     WHERE id = $2
     RETURNING id, room_name, TRIM(room_code) AS room_code, created_by, created_at`,
    [roomName, roomId],
  );
  return result.rows[0];
}

export async function deleteRoomById(roomId) {
  const result = await pool.query(
    "DELETE FROM rooms WHERE id = $1 RETURNING id",
    [roomId],
  );
  return result.rows[0];
}

export async function updateRoomMemberRole(roomId, userId, role) {
  const result = await pool.query(
    `UPDATE room_members
     SET role = $1
     WHERE room_id = $2 AND user_id = $3
     RETURNING id, room_id, user_id, role, joined_on`,
    [role, roomId, userId],
  );
  return result.rows[0];
}

export async function removeRoomMember(roomId, userId) {
  const result = await pool.query(
    `DELETE FROM room_members
     WHERE room_id = $1 AND user_id = $2
     RETURNING id`,
    [roomId, userId],
  );
  return result.rows[0];
}

export async function getRoomFinancialRows(roomId) {
  const [membersResult, expensesResult, sharesResult, settlementsResult] =
    await Promise.all([
      getRoomMembers(roomId),
      pool.query(
        `SELECT id, paid_by, amount::float8 AS amount
         FROM expenses
         WHERE room_id = $1`,
        [roomId],
      ),
      pool.query(
        `SELECT es.user_id, es.share_amount::float8 AS share_amount
         FROM expense_shares es
         JOIN expenses e ON e.id = es.expense_id
         WHERE e.room_id = $1`,
        [roomId],
      ),
      pool.query(
        `SELECT from_user, to_user, amount::float8 AS amount
         FROM settlements
         WHERE room_id = $1 AND status = 'Paid'`,
        [roomId],
      ),
    ]);

  return {
    members: membersResult,
    expenses: expensesResult.rows,
    shares: sharesResult.rows,
    paidSettlements: settlementsResult.rows,
  };
}
