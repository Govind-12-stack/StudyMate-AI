import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    uid: { type: String, required: true, index: true },
    exam: String,
    date: { type: Date, default: Date.now },
    dailyTarget: Number,
    schedule: [
      {
        subject: String,
        topic: String,
        duration: Number,
        activity: String,
        priority: String,
      },
    ],
    recommendations: [String],
  },
  { timestamps: true },
);
export default mongoose.model("StudyPlan", schema);
