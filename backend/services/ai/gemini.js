import { GoogleGenerativeAI } from "@google/generative-ai";

export function getGeminiModel() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const client = new GoogleGenerativeAI(
    process.env.GEMINI_API_KEY
  );

  return client.getGenerativeModel({
    model: "gemini-3.5-flash-lite"
  });
}

export async function generateText(prompt) {
  const model = getGeminiModel();
  const maxRetries = 3;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await model.generateContent(prompt);
      return result.response.text();

    } catch (error) {
      console.error(
        `Gemini attempt ${attempt} failed:`,
        error.message
      );

      if (error.status !== 503 || attempt === maxRetries) {
        throw error;
      }

      // Wait before trying again
      await new Promise(resolve =>
        setTimeout(resolve, 2000 * attempt)
      );
    }
  }
}