import path from "node:path";
import express from "express";
import cookieParser from "cookie-parser";
import { corsMiddleware } from "./middleware/corsMiddleware.js";
import { logger } from "./middleware/logger.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { ensureUploadDirectories } from "./middleware/uploadMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";
import settlementRoutes from "./routes/settlementRoutes.js";
import reminderRoutes from "./routes/reminderRoutes.js";

const app = express();
ensureUploadDirectories();

app.use(corsMiddleware);
app.use(express.json());
app.use(cookieParser());
app.use(logger);
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));

app.get("/", (req, res) => {
  res.send("RoomSplit Backend API is running!");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "RoomSplit server is healthy",
  });
});

app.get("/api/about", (req, res) => {
  res.json({
    project: "RoomSplit",
    sprint: "Sprint 5",
    version: "1.4.0",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/settlements", settlementRoutes);
app.use("/api/reminders", reminderRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
