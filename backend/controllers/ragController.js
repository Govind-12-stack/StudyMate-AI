import fs from "fs/promises";
import StudyMaterial from "../models/StudyMaterial.js";
import {
  ingestMaterial,
  answerFromMaterials,
} from "../services/rag/ragService.js";
export async function uploadMaterial(req, res) {
  if (!req.file)
    return res.status(400).json({ message: "Upload a PDF or text file" });
  try {
    const { exam, subject, chapter } = req.body;
    if (!exam) return res.status(400).json({ message: "Exam is required" });
    const result = await ingestMaterial({
      path: req.file.path,
      exam,
      subject,
      chapter,
      uid: req.user.uid,
      filename: req.file.originalname,
    });
    const record = await StudyMaterial.create({
      uid: req.user.uid,
      exam,
      subject,
      chapter,
      sourceDocument: req.file.originalname,
      chunkCount: result.chunkCount,
    });
    res.status(201).json(record);
  } finally {
    if (req.file?.path) await fs.unlink(req.file.path).catch(() => {});
  }
}
export async function ragQuestion(req, res) {
  const profileExam = req.body.exam;
  const result = await answerFromMaterials({
    question: req.body.question,
    exam: profileExam,
    uid: req.user.uid,
  });
  res.json(result);
}
