import pool from "../config/db.js";

try {
  await pool.query(
    "DROP TABLE IF EXISTS expense_shares, expenses, room_members, rooms, users CASCADE",
  );
  console.log(
    "RoomSplit tables dropped. Restart the server to create them again.",
  );
} finally {
  await pool.end();
}
