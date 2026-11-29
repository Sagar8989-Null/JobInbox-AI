import db from "../../database/db.js";
import { emails } from "../../database/schema.js";
import { desc, eq } from "drizzle-orm";
import { ApplicationStatus, CreateEmailRecord } from "../type.js";

export function createEmail(record: CreateEmailRecord) {
    const result = db
        .insert(emails)
        .values({
            gmailMessageId: record.gmail_message_id ?? null,
            subject: record.subject ?? "",
            sender: record.sender ?? "",
            receivedAt: record.received_at ?? null,
            emailType: record.email_type ?? "OTHER",
            company: record.company ?? null,
            role: record.role ?? null,
            package: record.package ?? null,
            eligibility: record.eligibility ?? null,
            deadline: record.deadline ?? null,
            location: record.location ?? null,
            applicationUrl: record.application_url ?? null,
            rawBody: record.raw_body ?? null,
            textAsHtml: record.text_as_html ?? null, 
        })
        .onConflictDoNothing()
        .run();

    let id: number | bigint | null = result.lastInsertRowid;

    if (result.changes === 0 && record.gmail_message_id) {
        const existing = db.select({ id: emails.id, }).from(emails).where(eq(emails.gmailMessageId, record.gmail_message_id)).get();
        id = existing?.id ?? null;
    }

    return { inserted: result.changes === 1, id, };
}

export function findAllEmails() {
    return db.select().from(emails).orderBy(desc(emails.createdAt)).all();
}

export function updateEmailStatus(id: number, status: ApplicationStatus) {
    const allowed = ["NOT_APPLIED", "APPLIED", "ASSESSMENT", "INTERVIEW", "SELECTED", "REJECTED",];

    if (!allowed.includes(status)) {
        throw new Error("Invalid application status.");
    }

    return db.update(emails).set({ applicationStatus: status, }).where(eq(emails.id, id)).run();
}