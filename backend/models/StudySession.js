import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    uid: { type: String, required: true, index: true },
    subject: { type: String, default: "General" },
    topic: String,
    startedAt: { type: Date, default: Date.now },
    endedAt: Date,
    durationMinutes: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "completed"], default: "active" },
  },
  { timestamps: true },
);
export default mongoose.model("StudySession", schema);
