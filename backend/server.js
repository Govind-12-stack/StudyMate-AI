// import "dotenv/config";
// import app from "./app.js";
// import { connectDB } from "./config/db.js";

// //dns.setServers(["1.1.1.1","8.8.8.8"]);

// const port = process.env.PORT || 5000;
// try {
//   await connectDB();
//   app.listen(port, () => console.log(`StudyMate API running on port ${port}`));
// } catch (error) {
//   console.error("Startup failed:", error.message);
//   process.exit(1);
// }


import dns from "node:dns";

// Fix MongoDB SRV DNS resolution
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";

const port = process.env.PORT || 5000;

try {
  await connectDB();

  app.listen(port, () => {
    console.log(`StudyMate API running on port ${port}`);
  });
} catch (error) {
  console.error("Startup failed:", error.message);
  process.exit(1);
}
