import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    uid: { type: String, required: true, unique: true, index: true },
    email: String,
    fullName: { type: String, default: "" },
    age: Number,
    educationLevel: { type: String, default: "College" },
    collegeName: String,
    exam: { type: String, default: "" },
    examDate: Date,
    subjects: [String],
    strongSubjects: [String],
    weakSubjects: [String],
    preparationLevel: { type: String, default: "Beginner" },
    completedSyllabus: [String],
    remainingSyllabus: String,
    dailyStudyHours: { type: Number, default: 4, min: 1, max: 16 },
    preferredStartTime: String,
    preferredEndTime: String,
    coachingTimings: String,
    breakPreferences: String,
    weeklyRestDays: [String],
    previousMockScore: Number,
    onboardingComplete: { type: Boolean, default: false },
  },
  { timestamps: true },
);
export default mongoose.model("StudentProfile", schema);
