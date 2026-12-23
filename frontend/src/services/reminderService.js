import { apiRequest } from "./api";

export function listReminders(roomId) {
  const query = roomId ? `?roomId=${roomId}` : "";
  return apiRequest(`/api/reminders${query}`);
}

export function createReminder(payload) {
  return apiRequest("/api/reminders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateReminder(reminderId, payload) {
  return apiRequest(`/api/reminders/${reminderId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteReminder(reminderId) {
  return apiRequest(`/api/reminders/${reminderId}`, {
    method: "DELETE",
  });
}
