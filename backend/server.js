import "dotenv/config";
import dns from "node:dns";
import app from "./app.js";
import { connectDB } from "./config/db.js";

// DNS workaround for local Windows development
if (process.platform === "win32" && process.env.NODE_ENV !== "production") {
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

const port = process.env.PORT || 5000;

try {
  await connectDB();

  app.listen(port, "0.0.0.0", () => {
    console.log(`StudyMate API running on port ${port}`);
  });
} catch (error) {
  console.error("Startup failed:", error.message);
  process.exit(1);
}
