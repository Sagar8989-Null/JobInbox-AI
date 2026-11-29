import { generateText } from "../config/model.js";
import { parseJsonFromModel } from "../utils/json-utils.js";
import { validatePlacementExtraction } from "../utils/placement-extraction.validator.js";
import extractorprompt from "../prompts/extractor.js";
import { PlacementExtraction } from "../type.js";

export async function extractPlacementDetails({ subject = "", body = "" }) {
  const originalEmail = `
                          Subject: ${subject}
                          Email body:${body}
                          `;

  const messages = [
    {
      role: "system",
      content: extractorprompt,
    },
    {
      role: "user",
      content: originalEmail,
    },
  ];

  console.log("OLLAMA EXTRACTION STARTED");

  const raw = await generateText(messages);
  console.log("OLLAMA RAW EXTRACTION:", raw);

  const data = parseJsonFromModel<PlacementExtraction>(raw);

  if (!data || Object.keys(data).length === 0) {
    throw new Error(
      "Ollama returned an invalid or empty JSON object."
    );
  }

  // const result = validatePlacementExtraction(
  //   data,
  //   originalEmail
  // );

  const result = {
    company: data.company?.value ?? null,
    role: data.role?.value ?? null,
    package: data.package?.value ?? null,
    eligibility: data.eligibility?.value ?? null,
    deadline: data.deadline?.value ?? null,
    location: data.location?.value ?? null,
    application_url: data.application_url?.value ?? null,
    email_type: data.email_type ?? "OTHER",
  };

  return {
    ...result,
    raw,
  };
}