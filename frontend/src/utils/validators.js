const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);

export function validateLogin({ email, password }) {
  const errors = {};
  const trimmedEmail = email.trim();
  if (!trimmedEmail) {
    errors.email = "Email is required";
  } else if (trimmedEmail.length > 255 || !EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = "Enter a valid email address";
  }
  if (!password) {
    errors.password = "Password is required";
  }
  return errors;
}

export function validateRegister({
  fullName,
  email,
  password,
  confirmPassword,
  role,
  profilePicture,
  termsAccepted,
}) {
  const errors = {};
  const trimmedName = fullName.trim();
  if (trimmedName.length < 2 || trimmedName.length > 100) {
    errors.fullName = "Full name must be between 2 and 100 characters";
  } else if (/^\d+$/.test(trimmedName)) {
    errors.fullName = "Full name cannot contain only numbers";
  }

  const trimmedEmail = email.trim();
  if (!trimmedEmail) {
    errors.email = "Email is required";
  } else if (trimmedEmail.length > 255 || !EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = "Enter a valid email address";
  }

  if (password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (password.length > 72) {
    errors.password = "Password must be at most 72 characters";
  } else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    errors.password = "Password must include at least one letter and one number";
  }

  if (!confirmPassword) {
    errors.confirmPassword = "Please confirm your password";
  } else if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }

  if (role !== "admin" && !profilePicture) {
    errors.profilePicture = "Profile picture is mandatory for regular users";
  } else if (profilePicture) {
    if (!ALLOWED_IMAGE_TYPES.has(profilePicture.type)) {
      errors.profilePicture = "Upload a JPG, PNG, or WebP image";
    } else if (profilePicture.size > 5 * 1024 * 1024) {
      errors.profilePicture = "Image must be 5 MB or smaller";
    }
  }

  if (!termsAccepted) {
    errors.termsAccepted = "Please accept the Terms and Conditions";
  }
  return errors;
}

export function validateExpenseForm({
  roomId,
  title,
  amount,
  category,
  expenseDate,
  splitType,
}) {
  const errors = {};
  if (!roomId) {
    errors.roomId = "Please select a room";
  }
  const trimmedTitle = (title || "").trim();
  if (trimmedTitle.length < 2 || trimmedTitle.length > 100) {
    errors.title = "Title must be between 2 and 100 characters";
  }
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > 10000000) {
    errors.amount = "Enter a positive amount up to 10,000,000";
  }
  if (!category) {
    errors.category = "Select a category";
  }
  if (!expenseDate) {
    errors.expenseDate = "Select an expense date";
  }
  if (splitType !== "equal" && splitType !== "custom") {
    errors.splitType = "Select a valid split type";
  }
  return errors;
}
