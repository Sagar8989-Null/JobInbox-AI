import { generateText } from "../config/model.js";
import { parseJsonFromModel } from "../utils/json-utils.js";
import classifierprompt from "../prompts/classifier.js"
import type { ClassificationResponse, EmailType, } from "../type.js";

const ALLOWED_TYPES = ["JOB_OPPORTUNITY", "ASSESSMENT", "INTERVIEW", "SELECTION", "REJECTION", "OTHER"];

export async function classifyEmail({ subject = "", body = "" }) {

  const originalEmail = `
                          Analyze this email.
                          Subject: ${subject}
                          Email body:${body}
                          `;


  console.log(originalEmail)

  const messages = [
    {
      role: "system",
      content: classifierprompt
    },
    {
      role: "user",
      content: originalEmail
    }
  ];

  const raw = await generateText(messages);
  const parsed = parseJsonFromModel<ClassificationResponse>(raw);

  console.log(parsed)

  const emailType = String(
    parsed.email_type || "OTHER"
  ).trim().toUpperCase();

  const validatedEmailType: EmailType =
    ALLOWED_TYPES.includes(emailType as EmailType)
      ? (emailType as EmailType)
      : "OTHER";


  return {
    email_type: validatedEmailType,
    reason: String(parsed.reason || "No reason provided."),
    raw,
  };
}
