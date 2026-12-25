import { apiRequest } from "./api";

export function listExpenses(filters = {}) {
  const params = new URLSearchParams();
  if (filters.roomId) params.set("roomId", filters.roomId);
  if (filters.category) params.set("category", filters.category);
  if (filters.search?.trim()) params.set("search", filters.search.trim());
  const query = params.toString();
  return apiRequest(`/api/expenses${query ? `?${query}` : ""}`);
}

export function getExpense(expenseId) {
  return apiRequest(`/api/expenses/${expenseId}`);
}

export function createExpense(payloadOrFormData) {
  const body =
    payloadOrFormData instanceof FormData
      ? payloadOrFormData
      : JSON.stringify(payloadOrFormData);
  return apiRequest("/api/expenses", { method: "POST", body });
}

export function updateExpense(expenseId, payloadOrFormData) {
  const body =
    payloadOrFormData instanceof FormData
      ? payloadOrFormData
      : JSON.stringify(payloadOrFormData);
  return apiRequest(`/api/expenses/${expenseId}`, { method: "PUT", body });
}

export function deleteExpense(expenseId) {
  return apiRequest(`/api/expenses/${expenseId}`, { method: "DELETE" });
}
