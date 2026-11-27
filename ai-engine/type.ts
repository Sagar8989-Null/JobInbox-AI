export type Message = {
    role: string;
    content: string;
}[];

export type EmailType =
    | "JOB_OPPORTUNITY"
    | "ASSESSMENT"
    | "INTERVIEW"
    | "SELECTION"
    | "REJECTION"
    | "OTHER";

export interface ClassificationResponse {
    email_type: EmailType;
    reason: string;
}

export interface ExtractionField {
    value: string | null;
    evidence: string | null;
}

export interface PlacementExtraction {
    company: ExtractionField | null;
    role: ExtractionField | null;
    package: ExtractionField | null;
    eligibility: ExtractionField | null;
    deadline: ExtractionField | null;
    location: ExtractionField | null;
    application_url: ExtractionField | null;
    email_type: EmailType;
}

export interface ValidatedPlacementExtraction {
    company: string | null;
    role: string | null;
    package: string | null;
    eligibility: string | null;
    deadline: string | null;
    location: string | null;
    application_url: string | null;
    email_type: EmailType;
}

export interface ClassificationResponse {
    email_type: EmailType;
    reason: string;
}