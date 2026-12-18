import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    uid: { type: String, required: true, index: true },
    exam: String,
    testName: { type: String, required: true },
    testDate: { type: Date, default: Date.now },
    totalMarks: { type: Number, required: true, min: 1 },
    obtainedMarks: { type: Number, required: true, min: 0 },
    percentage: { type: Number, default: 0 },
    accuracy: Number,
    correctAnswers: Number,
    incorrectAnswers: Number,
    unattempted: Number,
    subjectMarks: [{ subject: String, obtained: Number, total: Number }],
  },
  { timestamps: true },
);
schema.pre("validate", function (next) {
  if (this.obtainedMarks > this.totalMarks)
    return next(new Error("Obtained marks cannot exceed total marks"));
  this.percentage = Number(
    ((this.obtainedMarks / this.totalMarks) * 100).toFixed(2),
  );
  next();
});
export default mongoose.model("MockTest", schema);
