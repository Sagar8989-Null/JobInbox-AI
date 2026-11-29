import { Request, Response, NextFunction } from "express";

export interface ProcessEmailInput {
    subject?: string;
    body?: string;
    sender?: string;
    gmail_message_id?: string | null;
    received_at?: string | null;
    text_as_html?: string | null;
}

export interface ProcessEmailError extends Error {
    statusCode?: number;
}

export type EmailType =
    | "JOB_OPPORTUNITY"
    | "ASSESSMENT"
    | "INTERVIEW"
    | "SELECTION"
    | "REJECTION"
    | "OTHER";

export type ApplicationStatus =
    | "NOT_APPLIED"
    | "APPLIED"
    | "ASSESSMENT"
    | "INTERVIEW"
    | "SELECTED"
    | "REJECTED";

export interface CreateEmailRecord {
    gmail_message_id?: string | null;
    subject?: string;
    sender?: string;
    received_at?: string | null;
    email_type?: EmailType;
    company?: string | null;
    role?: string | null;
    package?: string | null;
    eligibility?: string | null;
    deadline?: string | null;
    location?: string | null;
    application_url?: string | null;
    raw_body?: string | null;
    text_as_html?: string | null;
}