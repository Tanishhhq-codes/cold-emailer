export type ContactStatus = "pending" | "sent" | "failed" | "skipped";

export interface Contact {
  id: number;
  sno: number;
  name: string;
  firstName: string;
  email: string;
  title: string;
  company: string;
  status: ContactStatus;
  sentAt?: string;
  errorMessage?: string;
}

export interface EmailTemplate {
  subject: string;
  body: string;
}

export interface ContactStats {
  total: number;
  pending: number;
  sent: number;
  failed: number;
  skipped: number;
}

export interface Settings {
  gmailUser: string;
  gmailAppPassword: string;
  resumePath: string;
}
