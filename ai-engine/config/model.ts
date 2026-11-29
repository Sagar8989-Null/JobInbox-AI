//sagar

import { Message } from "../type.js";

const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434/api/chat";

const MODEL_ID = (process.env.MODEL_ID || "qwen2.5:1.5b").trim();

export async function generateText(messages: Message) {
  const response = await fetch(OLLAMA_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", },
    body: JSON.stringify({
      model: MODEL_ID,
      messages,
      stream: false,
      options: { temperature: 0, num_predict: 350, },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Ollama request failed (${response.status}): ${errorText}`
    );
  }

  const data = await response.json();
  console.log(data)

  return data?.message?.content ?? "";
}

















//shree

// import { GoogleGenAI } from "@google/genai";
// import "dotenv/config";

// const API_KEY = process.env.GEMINI_API_KEY;

// if (!API_KEY) {
//   throw new Error("GEMINI_API_KEY is missing in .env file");
// }

// const MODEL_ID =
//   process.env.GEMINI_MODEL || "gemini-2.5-flash-lite";


// const ai = new GoogleGenAI({
//   apiKey: API_KEY
// });

// let generationQueue = Promise.resolve();

// async function runGeneration(messages) {
//   const systemInstruction = messages
//     .filter((msg) => msg.role === "system")
//     .map((msg) => msg.content)
//     .join("\n\n");

//   const contents = messages
//     .filter((msg) => msg.role !== "system")
//     .map((msg) => ({
//       role: msg.role === "assistant" ? "model" : "user",
//       parts: [{ text: String(msg.content) }]
//     }));

//   const response = await ai.models.generateContent({
//     model: MODEL_ID,
//     contents,
//     config: {
//       systemInstruction,
//       temperature: 0.1,
//       maxOutputTokens: 2048
//     }
//   });

//   const result = response.text;

//   if (!result) {
//     throw new Error("Gemini returned an empty response");
//   }

//   return result.trim();
// }

// export async function generateText(messages) {
//   console.log("GEMINI INPUT:", messages);
//   const currentTask = generationQueue.then(() =>
//     runGeneration(messages)
//   );

//   generationQueue = currentTask.catch(() => { });

//   const result = await currentTask;
//   console.log("GEMINI OUTPUT:", result);

//   return result;
// }
