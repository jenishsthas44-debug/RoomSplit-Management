import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import {
  createRoomsTable,
  createRoomMembersTable,
} from "../models/roomModel.js";
import {
  createExpensesTable,
  createExpenseSharesTable,
} from "../models/expenseModel.js";
import { createSettlementsTable } from "../models/settlementModel.js";
import { createBillRemindersTable } from "../models/reminderModel.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createRoomsTable();
  await createRoomMembersTable();
  await createExpensesTable();
  await createExpenseSharesTable();
  await createSettlementsTable();
  await createBillRemindersTable();
}
