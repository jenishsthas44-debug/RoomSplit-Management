import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import multer from "multer";
import { AppError } from "../utils/AppError.js";

const UPLOAD_ROOT = path.resolve(process.cwd(), "uploads");
const PROFILES_DIR = path.join(UPLOAD_ROOT, "profiles");
const RECEIPTS_DIR = path.join(UPLOAD_ROOT, "receipts");

export function ensureUploadDirectories() {
  fs.mkdirSync(PROFILES_DIR, { recursive: true });
  fs.mkdirSync(RECEIPTS_DIR, { recursive: true });
}

ensureUploadDirectories();

const IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const ATTACHMENT_MIME_TYPES = new Set([
  ...IMAGE_MIME_TYPES,
  "application/pdf",
]);

function makeStorage(targetDir) {
  return multer.diskStorage({
    destination(req, file, cb) {
      ensureUploadDirectories();
      cb(null, targetDir);
    },
    filename(req, file, cb) {
      const ext = path.extname(file.originalname || "").toLowerCase() || ".bin";
      const safeExt = /^[.][a-z0-9]{1,8}$/.test(ext) ? ext : ".bin";
      const unique = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${safeExt}`;
      cb(null, unique);
    },
  });
}

function createFilter(allowedMimes, message) {
  return (req, file, cb) => {
    if (!allowedMimes.has(file.mimetype)) {
      return cb(new AppError(message, 400));
    }
    return cb(null, true);
  };
}

export const uploadProfilePicture = multer({
  storage: makeStorage(PROFILES_DIR),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: createFilter(
    IMAGE_MIME_TYPES,
    "Profile picture must be a JPG, PNG, or WebP image",
  ),
}).single("profile_picture");

export const uploadReceiptAttachment = multer({
  storage: makeStorage(RECEIPTS_DIR),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: createFilter(
    ATTACHMENT_MIME_TYPES,
    "Attachment must be a JPG, PNG, WebP image, or PDF document",
  ),
}).single("attachment");

export function toPublicUploadPath(folder, filename) {
  if (!filename) return null;
  return `/uploads/${folder}/${filename}`;
}
