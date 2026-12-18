import { Router } from "express";
import { body, validationResult } from "express-validator";
import { protect } from "../middleware/auth.js";
import * as c from "../controllers/coreController.js";
import * as rag from "../controllers/ragController.js";
import multer from "multer";
import path from "path";
import os from "os";

const router = Router();

// Forward asynchronous errors to Express error middleware
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve()
    .then(() => fn(req, res, next))
    .catch(next);
};

const upload = multer({
  dest: path.join(os.tmpdir(), "studymate-uploads"),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    cb(null, /\.(pdf|txt)$/i.test(file.originalname)),
});

// Health check
router.get("/health", (req, res) =>
  res.json({ status: "ok", service: "StudyMate AI API" }),
);

// Protect all remaining routes
router.use(asyncHandler(protect));

// Profile
router.get("/profile", asyncHandler(c.getProfile));
router.put("/profile", asyncHandler(c.saveProfile));

// Daily goals
router.get("/goals", asyncHandler(c.listGoals));

router.post(
  "/goals",
  [body("title").isString().trim().isLength({ min: 1, max: 180 })],
  (req, res, next) => {
    const e = validationResult(req);

    if (!e.isEmpty()) {
      return res.status(400).json({
        message: "Invalid goal title",
      });
    }

    next();
  },
  asyncHandler(c.createGoal),
);

router.patch("/goals/:id", asyncHandler(c.updateGoal));
router.delete("/goals/:id", asyncHandler(c.deleteGoal));

// Study sessions
router.post("/sessions/start", asyncHandler(c.startSession));
router.post("/sessions/:id/stop", asyncHandler(c.stopSession));
router.get("/sessions", asyncHandler(c.listSessions));

// Mock tests
router.get("/mock-tests", asyncHandler(c.listTests));
router.post("/mock-tests", asyncHandler(c.createTest));

// AI features
router.post("/ai/plan", asyncHandler(c.makePlan));
router.post("/ai/chat", asyncHandler(c.chat));
router.post("/ai/analyze", asyncHandler(c.analyze));

// RAG routes
router.post(
  "/rag/ingest",
  upload.single("file"),
  asyncHandler(rag.uploadMaterial),
);

router.post("/rag/ask", asyncHandler(rag.ragQuestion));

export default router;
