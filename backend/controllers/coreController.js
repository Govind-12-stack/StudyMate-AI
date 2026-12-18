import StudentProfile from "../models/StudentProfile.js";
import DailyGoal from "../models/DailyGoal.js";
import StudySession from "../models/StudySession.js";
import MockTest from "../models/MockTest.js";
import ChatHistory from "../models/ChatHistory.js";
import StudyPlan from "../models/StudyPlan.js";
import { createPlan } from "../services/ai/planner.js";
import { generateText } from "../services/ai/gemini.js";
export async function getProfile(req, res) {
  const profile = await StudentProfile.findOne({ uid: req.user.uid });
  res.json(profile || {});
}
export async function saveProfile(req, res) {
  const allowed = [
    "fullName",
    "age",
    "educationLevel",
    "collegeName",
    "exam",
    "examDate",
    "subjects",
    "strongSubjects",
    "weakSubjects",
    "preparationLevel",
    "completedSyllabus",
    "remainingSyllabus",
    "dailyStudyHours",
    "preferredStartTime",
    "preferredEndTime",
    "coachingTimings",
    "breakPreferences",
    "weeklyRestDays",
    "previousMockScore",
  ];
  const data = Object.fromEntries(
    Object.entries(req.body).filter(([k]) => allowed.includes(k)),
  );
  const profile = await StudentProfile.findOneAndUpdate(
    { uid: req.user.uid },
    {
      $set: {
        ...data,
        uid: req.user.uid,
        email: req.user.email,
        onboardingComplete: Boolean(data.exam && data.fullName),
      },
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );
  res.json(profile);
}
export async function listGoals(req, res) {
  res.json(
    await DailyGoal.find({ uid: req.user.uid })
      .sort({ goalDate: 1, createdAt: -1 })
      .limit(200),
  );
}
export async function createGoal(req, res) {
  const { title, subject, topic, durationMinutes, goalDate } = req.body;
  if (!title?.trim())
    return res.status(400).json({ message: "Task title is required" });
  res
    .status(201)
    .json(
      await DailyGoal.create({
        uid: req.user.uid,
        title,
        subject,
        topic,
        durationMinutes,
        goalDate,
      }),
    );
}
export async function updateGoal(req, res) {
  const item = await DailyGoal.findOneAndUpdate(
    { _id: req.params.id, uid: req.user.uid },
    { $set: req.body },
    { new: true, runValidators: true },
  );
  if (!item) return res.status(404).json({ message: "Goal not found" });
  res.json(item);
}
export async function deleteGoal(req, res) {
  const item = await DailyGoal.findOneAndDelete({
    _id: req.params.id,
    uid: req.user.uid,
  });
  if (!item) return res.status(404).json({ message: "Goal not found" });
  res.json({ message: "Goal deleted" });
}
export async function startSession(req, res) {
  const active = await StudySession.findOne({
    uid: req.user.uid,
    status: "active",
  });
  if (active)
    return res
      .status(409)
      .json({
        message:
          "You already have an active session. Stop it before starting another.",
      });
  const s = await StudySession.create({
    uid: req.user.uid,
    subject: req.body.subject || "General",
    topic: req.body.topic,
    startedAt: new Date(),
  });
  res.status(201).json(s);
}
export async function stopSession(req, res) {
  const s = await StudySession.findOne({
    uid: req.user.uid,
    _id: req.params.id,
    status: "active",
  });
  if (!s) return res.status(404).json({ message: "Active session not found" });
  s.endedAt = new Date();
  s.durationMinutes = Math.max(
    1,
    Math.round((s.endedAt - s.startedAt) / 60000),
  );
  s.status = "completed";
  await s.save();
  res.json(s);
}
export async function listSessions(req, res) {
  res.json(
    await StudySession.find({ uid: req.user.uid, status: "completed" })
      .sort({ startedAt: -1 })
      .limit(500),
  );
}
export async function listTests(req, res) {
  res.json(
    await MockTest.find({ uid: req.user.uid })
      .sort({ testDate: -1 })
      .limit(200),
  );
}
export async function createTest(req, res) {
  const { testName, totalMarks, obtainedMarks } = req.body;
  if (!testName || !totalMarks || obtainedMarks === undefined)
    return res
      .status(400)
      .json({
        message: "Test name, total marks and obtained marks are required",
      });
  res
    .status(201)
    .json(await MockTest.create({ ...req.body, uid: req.user.uid }));
}
export async function makePlan(req, res) {
  const profile = await StudentProfile.findOne({ uid: req.user.uid });
  const input = { ...profile?.toObject(), ...req.body };
  const plan = await createPlan(input);
  const saved = await StudyPlan.create({
    uid: req.user.uid,
    exam: input.exam,
    dailyTarget: plan.dailyTarget,
    ...plan,
  });
  res.json(saved);
}
export async function chat(req, res) {
  const question = req.body.question?.trim();
  if (!question)
    return res.status(400).json({ message: "Question is required" });
  const profile = await StudentProfile.findOne({ uid: req.user.uid });
  const history = await ChatHistory.find({ uid: req.user.uid })
    .sort({ createdAt: -1 })
    .limit(8);
  const prompt = `You are StudyMate AI, a supportive study coach. Give practical, clear answers. Do not invent official exam syllabus facts or claim certainty about exam outcomes. Student context: ${JSON.stringify(profile || {})}. Recent conversation: ${history
    .reverse()
    .map((x) => x.role + ": " + x.content)
    .join("\n")}. Student question: ${question}`;
  const answer = await generateText(prompt);
  await ChatHistory.create({
    uid: req.user.uid,
    role: "user",
    content: question,
  });
  await ChatHistory.create({
    uid: req.user.uid,
    role: "assistant",
    content: answer,
  });
  res.json({ answer, sources: [] });
}
export async function analyze(req, res) {
  const profile = await StudentProfile.findOne({ uid: req.user.uid });
  const [goals, sessions, tests] = await Promise.all([
    DailyGoal.find({ uid: req.user.uid }),
    StudySession.find({ uid: req.user.uid, status: "completed" }),
    MockTest.find({ uid: req.user.uid }),
  ]);
  const answer = await generateText(
    `Analyze this student's preparation and give practical recommendations. Do not predict exam result. Data: ${JSON.stringify({ profile, goals, sessions: sessions.slice(0, 50), tests })}`,
  );
  res.json({ analysis: answer });
}
