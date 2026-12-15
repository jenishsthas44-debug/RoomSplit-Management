import express from "express";
import cookieParser from "cookie-parser";
import { corsMiddleware } from "./middleware/corsMiddleware.js";
import { logger } from "./middleware/logger.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";

const app = express();

app.use(corsMiddleware);
app.use(express.json());
app.use(cookieParser());
app.use(logger);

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
    sprint: "Sprint 4",
    version: "1.3.0",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/expenses", expenseRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
