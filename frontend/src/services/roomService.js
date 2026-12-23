import { apiRequest } from "./api";

export function getMyRooms() {
  return apiRequest("/api/rooms/my");
}

export function createRoom(roomName) {
  return apiRequest("/api/rooms", {
    method: "POST",
    body: JSON.stringify({ room_name: roomName }),
  });
}

export function joinRoom(roomCode) {
  return apiRequest("/api/rooms/join", {
    method: "POST",
    body: JSON.stringify({ room_code: roomCode }),
  });
}

export function getRoomDetails(roomId) {
  return apiRequest(`/api/rooms/${roomId}`);
}

export function getRoomBalances(roomId) {
  return apiRequest(`/api/rooms/${roomId}/balances`);
}

export function updateRoomName(roomId, roomName) {
  return apiRequest(`/api/rooms/${roomId}`, {
    method: "PUT",
    body: JSON.stringify({ room_name: roomName }),
  });
}

export function deleteRoom(roomId) {
  return apiRequest(`/api/rooms/${roomId}`, {
    method: "DELETE",
  });
}

export function updateRoomMemberRole(roomId, memberId, role) {
  return apiRequest(`/api/rooms/${roomId}/members/${memberId}`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
}

export function removeRoomMember(roomId, memberId) {
  return apiRequest(`/api/rooms/${roomId}/members/${memberId}`, {
    method: "DELETE",
  });
}
