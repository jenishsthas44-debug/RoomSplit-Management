import { apiRequest } from "./api";

export function getCurrentSession() {
  return apiRequest("/api/auth/me");
}

export function loginUser(credentials) {
  return apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}

export function registerUser(formData) {
  return apiRequest("/api/auth/register", {
    method: "POST",
    body: formData,
  });
}

export function updateProfile(formData) {
  return apiRequest("/api/auth/profile", {
    method: "PUT",
    body: formData,
  });
}

export function logoutUser() {
  return apiRequest("/api/auth/logout", { method: "POST" });
}
