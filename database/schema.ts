import { sqliteTable, integer, text, } from "drizzle-orm/sqlite-core";

import { sql } from "drizzle-orm";

export const emails = sqliteTable("emails", {

    id: integer("id").primaryKey({ autoIncrement: true }),
    gmailMessageId: text("gmail_message_id").unique(),
    subject: text("subject").notNull().default(""),
    sender: text("sender").notNull().default(""),
    receivedAt: text("received_at"),
    emailType: text("email_type").notNull().default("OTHER"),
    company: text("company"),
    role: text("role"),
    package: text("package"),
    eligibility: text("eligibility"),
    deadline: text("deadline"),
    location: text("location"),
    applicationUrl: text("application_url"),
    applicationStatus: text("application_status").notNull().default("NOT_APPLIED"),
    rawBody: text("raw_body"),
    textAsHtml: text("text_as_html"),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),

});