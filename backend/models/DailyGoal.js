import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    uid: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    subject: { type: String, default: "General" },
    topic: String,
    durationMinutes: { type: Number, default: 45, min: 1, max: 600 },
    actualMinutes: { type: Number, default: 0 },
    completed: { type: Boolean, default: false },
    goalDate: { type: Date, default: Date.now },
  },
  { timestamps: true },
);
export default mongoose.model("DailyGoal", schema);
