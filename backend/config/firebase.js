import admin from "firebase-admin";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function getFirebaseAdmin() {
  if (admin.apps.length > 0) {
    return admin;
  }

  let serviceAccount;

  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    // Cloud deployment
    serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  } else {
    // Local development
    const serviceAccountPath = path.resolve(
      __dirname,
      "..",
      process.env.FIREBASE_SERVICE_ACCOUNT_PATH ||
        "./firebase-service-account.json",
    );

    serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));
  }

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });

  console.log("Firebase Admin initialized successfully!");

  return admin;
}
