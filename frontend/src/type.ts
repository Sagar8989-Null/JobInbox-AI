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

export type ApplicationFilter =
    | "ALL"
    | ApplicationStatus
    | EmailType;





// export interface GetEmailsResponse {
//     success: boolean;
//     count: number;
//     emails: Email[];
// }


export interface UpdateEmailStatusResponse {
    success: boolean;
    updated: boolean;
    message: string;
}


export interface ApiError {
    message: string;
    status?: number;
}


export interface StatusBadgeProps {
    status: ApplicationStatus;
}


export interface StatCardProps {
    label: string;
    value: string | number;
    icon: string;
}


export interface TypeBadgeProps {
    type: EmailType;
}


export interface StatusSelectProps {
    value: ApplicationStatus;
    onChange: (value: ApplicationStatus) => void;
}


export interface DetailProps {
    label: string;
    value: string | null | undefined;
}


export interface OpportunityModalProps {
    selected: EmailRecord | null;
    onClose: () => void;
}


export interface NavItem {
    path: string;
    label: string;
    icon: string;
}

export interface EmailRecord {
    id: number;
    gmail_message_id?: string | null;
    subject: string;
    sender: string;
    received_at?: string | null;

    email_type: EmailType;

    company?: string | null;
    role?: string | null;
    package?: string | null;
    eligibility?: string | null;
    deadline?: string | null;
    location?: string | null;
    application_url?: string | null;

    application_status: ApplicationStatus;

    rawBody?: string | null;
    textAsHtml?: string | null;  
    created_at?: string | null;
}

export interface EmailsResponse {
    success: boolean;
    count: number;
    emails: EmailRecord[];
}

export interface UpdateStatusResponse {
    success: boolean;
    updated: boolean;
    message: string;
}