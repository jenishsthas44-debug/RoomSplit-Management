import pool from "../config/db.js";

try {
  const rooms = await pool.query(
    `SELECT r.id, r.room_name, TRIM(r.room_code) AS room_code, u.full_name AS created_by, r.created_at
     FROM rooms r
     JOIN users u ON u.id = r.created_by
     ORDER BY r.id`,
  );
  console.log("Rooms:");
  console.table(rooms.rows);

  const members = await pool.query(
    `SELECT rm.id, r.room_name, u.full_name, rm.role, rm.joined_on
     FROM room_members rm
     JOIN rooms r ON r.id = rm.room_id
     JOIN users u ON u.id = rm.user_id
     ORDER BY rm.room_id, rm.id`,
  );
  console.log("Room Members:");
  console.table(members.rows);
} finally {
  await pool.end();
}
