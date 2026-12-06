const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROOM_CODE_REGEX = /^[A-Z0-9]{6}$/;

export function validateRegister(body) {
  const payload = body ?? {};
  const fullName = payload.full_name ?? payload.fullName ?? payload.name;
  const { email, password } = payload;
  const confirmPassword = payload.confirm_password ?? payload.confirmPassword;

  if (
    typeof fullName !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Full name, email and password are required";
  }

  const trimmedName = fullName.trim();
  if (trimmedName.length < 2 || trimmedName.length > 100) {
    return "Full name must be between 2 and 100 characters";
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return "Email is not valid";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }
  if (confirmPassword !== undefined && confirmPassword !== password) {
    return "Passwords do not match";
  }
  return null;
}

export function validateLogin(body) {
  const { email, password } = body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Email and password are required";
  }
  return null;
}

export function validateCreateRoom(body) {
  const payload = body ?? {};
  const roomName = payload.room_name ?? payload.roomName;

  if (typeof roomName !== "string" || !roomName.trim()) {
    return "Room name is required";
  }
  const trimmed = roomName.trim();
  if (trimmed.length < 2 || trimmed.length > 100) {
    return "Room name must be between 2 and 100 characters";
  }
  return null;
}

export function validateJoinRoom(body) {
  const payload = body ?? {};
  const roomCode = payload.room_code ?? payload.roomCode;

  if (typeof roomCode !== "string" || !roomCode.trim()) {
    return "Room code is required";
  }
  const normalized = roomCode.trim().toUpperCase();
  if (!ROOM_CODE_REGEX.test(normalized)) {
    return "Room code must be 6 alphanumeric characters";
  }
  return null;
}
