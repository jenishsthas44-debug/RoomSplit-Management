import { AppError } from "../utils/AppError.js";
import { validateReminder } from "../utils/validator.js";
import {
  createReminderRecord,
  deleteReminderById,
  getRemindersForUser,
  updateReminderRecord,
} from "../models/reminderModel.js";

export async function listReminders(req, res) {
  let roomId;
  if (req.query.roomId !== undefined && req.query.roomId !== "") {
    roomId = Number(req.query.roomId);
    if (!Number.isInteger(roomId) || roomId <= 0) {
      throw new AppError("Invalid roomId filter", 400);
    }
  }

  const reminders = await getRemindersForUser(req.userId, roomId);
  res.json({ reminders });
}

export async function getReminder(req, res) {
  res.json({
    reminder: {
      ...req.reminder,
      my_role: req.membership.role,
    },
  });
}

export async function createReminder(req, res) {
  const error = validateReminder(req.body, { requireRoomId: true });
  if (error) {
    throw new AppError(error, 400);
  }

  const billName = (req.body.bill_name ?? req.body.billName).trim();
  const amount = Number(Number(req.body.amount).toFixed(2));
  const repeatType = req.body.repeat_type ?? req.body.repeatType ?? "Monthly";
  const dueDate = req.body.due_date ?? req.body.dueDate;

  const reminder = await createReminderRecord({
    roomId: req.room.id,
    createdBy: req.userId,
    billName,
    amount,
    repeatType,
    dueDate,
  });

  res.status(201).json({
    message: "Bill reminder created successfully",
    reminder: {
      ...reminder,
      my_role: req.membership.role,
    },
  });
}

export async function updateReminder(req, res) {
  const payload = {
    bill_name: req.body.bill_name ?? req.body.billName ?? req.reminder.bill_name,
    amount: req.body.amount ?? req.reminder.amount,
    repeat_type: req.body.repeat_type ?? req.body.repeatType ?? req.reminder.repeat_type,
    due_date: req.body.due_date ?? req.body.dueDate ?? req.reminder.due_date,
  };

  const error = validateReminder(payload, { requireRoomId: false });
  if (error) {
    throw new AppError(error, 400);
  }

  const isCompleted =
    req.body.is_completed !== undefined
      ? Boolean(req.body.is_completed)
      : req.reminder.is_completed;

  const updated = await updateReminderRecord(req.reminder.id, {
    billName: payload.bill_name.trim(),
    amount: Number(Number(payload.amount).toFixed(2)),
    repeatType: payload.repeat_type,
    dueDate: payload.due_date,
    isCompleted,
  });

  res.json({
    message: "Bill reminder updated successfully",
    reminder: {
      ...updated,
      my_role: req.membership.role,
    },
  });
}

export async function deleteReminder(req, res) {
  await deleteReminderById(req.reminder.id);
  res.json({ message: "Bill reminder deleted successfully" });
}
