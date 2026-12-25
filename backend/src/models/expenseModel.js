import pool from "../config/db.js";

export async function createExpensesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS expenses (
      id SERIAL PRIMARY KEY,
      room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
      paid_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(100) NOT NULL,
      category VARCHAR(50) NOT NULL,
      amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
      split_type VARCHAR(20) NOT NULL DEFAULT 'equal'
        CHECK (split_type IN ('equal', 'custom')),
      expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
      notes TEXT NOT NULL DEFAULT '',
      receipt_url TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query(`
    ALTER TABLE expenses
    ADD COLUMN IF NOT EXISTS receipt_url TEXT
  `);
}

export async function createExpenseSharesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS expense_shares (
      id SERIAL PRIMARY KEY,
      expense_id INTEGER NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      share_amount NUMERIC(10, 2) NOT NULL CHECK (share_amount >= 0),
      UNIQUE (expense_id, user_id)
    )
  `);
}

export async function findExpenseById(expenseId) {
  const result = await pool.query(
    `SELECT
       e.id,
       e.room_id,
       r.room_name,
       TRIM(r.room_code) AS room_code,
       e.paid_by,
       payer.full_name AS paid_by_name,
       e.created_by,
       creator.full_name AS created_by_name,
       e.title,
       e.category,
       e.amount::float8 AS amount,
       e.split_type,
       TO_CHAR(e.expense_date, 'YYYY-MM-DD') AS expense_date,
       e.notes,
       e.receipt_url,
       e.created_at,
       e.updated_at
     FROM expenses e
     JOIN rooms r ON r.id = e.room_id
     JOIN users payer ON payer.id = e.paid_by
     JOIN users creator ON creator.id = e.created_by
     WHERE e.id = $1`,
    [expenseId],
  );
  return result.rows[0];
}

export async function findExpenseShares(expenseId) {
  const result = await pool.query(
    `SELECT
       es.id,
       es.expense_id,
       es.user_id,
       u.full_name,
       u.email,
       u.profile_picture,
       es.share_amount::float8 AS share_amount
     FROM expense_shares es
     JOIN users u ON u.id = es.user_id
     WHERE es.expense_id = $1
     ORDER BY es.id ASC`,
    [expenseId],
  );
  return result.rows;
}

export async function getExpensesForUser(userId, filters = {}) {
  const params = [userId];
  const conditions = ["rm.user_id = $1"];

  if (filters.roomId) {
    params.push(filters.roomId);
    conditions.push(`e.room_id = $${params.length}`);
  }
  if (filters.category) {
    params.push(filters.category);
    conditions.push(`e.category = $${params.length}`);
  }
  if (filters.search) {
    params.push(`%${filters.search}%`);
    conditions.push(
      `(e.title ILIKE $${params.length} OR e.category ILIKE $${params.length} OR payer.full_name ILIKE $${params.length})`,
    );
  }

  const result = await pool.query(
    `SELECT
       e.id,
       e.room_id,
       r.room_name,
       TRIM(r.room_code) AS room_code,
       rm.role AS my_role,
       e.paid_by,
       payer.full_name AS paid_by_name,
       e.created_by,
       creator.full_name AS created_by_name,
       e.title,
       e.category,
       e.amount::float8 AS amount,
       e.split_type,
       TO_CHAR(e.expense_date, 'YYYY-MM-DD') AS expense_date,
       e.notes,
       e.receipt_url,
       e.created_at,
       e.updated_at
     FROM expenses e
     JOIN rooms r ON r.id = e.room_id
     JOIN room_members rm ON rm.room_id = e.room_id
     JOIN users payer ON payer.id = e.paid_by
     JOIN users creator ON creator.id = e.created_by
     WHERE ${conditions.join(" AND ")}
     ORDER BY e.expense_date DESC, e.id DESC`,
    params,
  );
  return result.rows;
}

async function replaceExpenseShares(client, expenseId, shares) {
  await client.query("DELETE FROM expense_shares WHERE expense_id = $1", [
    expenseId,
  ]);

  for (const share of shares) {
    await client.query(
      `INSERT INTO expense_shares (expense_id, user_id, share_amount)
       VALUES ($1, $2, $3)`,
      [expenseId, share.user_id, share.share_amount],
    );
  }
}

export async function createExpenseWithShares({
  roomId,
  paidBy,
  createdBy,
  title,
  category,
  amount,
  splitType,
  expenseDate,
  notes = "",
  receiptUrl = null,
  shares,
}) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const expenseResult = await client.query(
      `INSERT INTO expenses (
         room_id, paid_by, created_by, title, category, amount, split_type, expense_date, notes, receipt_url
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id`,
      [
        roomId,
        paidBy,
        createdBy,
        title,
        category,
        amount,
        splitType,
        expenseDate,
        notes,
        receiptUrl,
      ],
    );

    const expenseId = expenseResult.rows[0].id;
    await replaceExpenseShares(client, expenseId, shares);
    await client.query("COMMIT");

    const expense = await findExpenseById(expenseId);
    const savedShares = await findExpenseShares(expenseId);
    return { expense, shares: savedShares };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function updateExpenseWithShares(
  expenseId,
  { paidBy, title, category, amount, splitType, expenseDate, notes = "", receiptUrl, shares },
) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    await client.query(
      `UPDATE expenses
       SET paid_by = $1,
           title = $2,
           category = $3,
           amount = $4,
           split_type = $5,
           expense_date = $6,
           notes = $7,
           receipt_url = COALESCE($8, receipt_url),
           updated_at = NOW()
       WHERE id = $9`,
      [paidBy, title, category, amount, splitType, expenseDate, notes, receiptUrl ?? null, expenseId],
    );

    await replaceExpenseShares(client, expenseId, shares);
    await client.query("COMMIT");

    const expense = await findExpenseById(expenseId);
    const savedShares = await findExpenseShares(expenseId);
    return { expense, shares: savedShares };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function deleteExpenseById(expenseId) {
  const result = await pool.query(
    "DELETE FROM expenses WHERE id = $1 RETURNING id",
    [expenseId],
  );
  return result.rows[0];
}
