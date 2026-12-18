import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    uid: { type: String, required: true, index: true },
    exam: { type: String, required: true },
    subject: String,
    chapter: String,
    sourceDocument: String,
    chunkCount: Number,
    status: { type: String, default: "processed" },
  },
  { timestamps: true },
);
export default mongoose.model("StudyMaterial", schema);
