import { apiRequest } from "./api";

export function listSettlements(filters = {}) {
  const params = new URLSearchParams();
  if (filters.roomId) params.set("roomId", filters.roomId);
  if (filters.status) params.set("status", filters.status);
  const query = params.toString();
  return apiRequest(`/api/settlements${query ? `?${query}` : ""}`);
}

export function createSettlement(payloadOrFormData) {
  const body =
    payloadOrFormData instanceof FormData
      ? payloadOrFormData
      : JSON.stringify(payloadOrFormData);
  return apiRequest("/api/settlements", { method: "POST", body });
}

export function updateSettlement(settlementId, payloadOrFormData) {
  const body =
    payloadOrFormData instanceof FormData
      ? payloadOrFormData
      : JSON.stringify(payloadOrFormData);
  return apiRequest(`/api/settlements/${settlementId}`, { method: "PUT", body });
}

export function deleteSettlement(settlementId) {
  return apiRequest(`/api/settlements/${settlementId}`, { method: "DELETE" });
}
