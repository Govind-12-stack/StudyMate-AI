import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import apiRoutes from "./routes/apiRoutes.js";
import { notFound, errorHandler } from "./middleware/error.js";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: (process.env.CLIENT_URL || "http://localhost:5173")
      .split(",")
      .map((url) => url.trim()),
  }),
);

app.use(express.json({ limit: "1mb" }));

// Server health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "StudyMate AI Backend is running",
  });
});

app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 250,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);

app.use("/api", apiRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
