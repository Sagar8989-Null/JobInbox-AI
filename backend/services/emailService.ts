import { classifyEmail } from "../../ai-engine/services/classifier-service.js";
import { extractPlacementDetails } from "../../ai-engine/services/extractor-service.js";
import { createEmail, updateEmailStatus } from "../repositories/emailRepository.js";
import type { ProcessEmailInput, ProcessEmailError, EmailType, ApplicationStatus } from "../type.ts";


export async function processEmail(data: ProcessEmailInput = {}) {
    const subject = String(data.subject ?? "");
    const body = String(data.body ?? "");
    const text_as_html = data.text_as_html ?? null;
    const sender = String(data.sender ?? "");

    const gmail_message_id = data.gmail_message_id ?? null;
    const received_at = data.received_at ?? null;

    if (!subject.trim() && !body.trim()) {
        const error: ProcessEmailError = new Error("Provide an email subject or body.");
        error.statusCode = 400;
        throw error;
    }

    const input = { subject, body };

    const classification = await classifyEmail(input);

    let details = null;
    let saved = null;

    if (classification.email_type !== "OTHER") {
        details = await extractPlacementDetails(input);

        const record = {
            gmail_message_id,
            subject,
            sender,
            received_at,
            ...details,
            email_type: classification.email_type,
            raw_body: body,
            text_as_html, 
        };

        saved = createEmail(record);
    }

    return { classification, details, saved };
}
export function changeApplicationStatus(id: number, status: ApplicationStatus) {
    return updateEmailStatus(id, status);
}