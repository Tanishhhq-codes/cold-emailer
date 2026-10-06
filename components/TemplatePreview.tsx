"use client";

import type { Contact, EmailTemplate } from "@/lib/types";

function personalize(text: string, contact: Contact): string {
  return text
    .replace(/\{\{firstName\}\}/g, contact.firstName)
    .replace(/\{\{company\}\}/g, contact.company)
    .replace(/\{\{name\}\}/g, contact.name)
    .replace(/\{\{title\}\}/g, contact.title)
    .replace(/\{\{email\}\}/g, contact.email);
}

interface TemplatePreviewProps {
  template: EmailTemplate;
  sampleContact: Contact;
}

export function TemplatePreview({ template, sampleContact }: TemplatePreviewProps) {
  const subject = personalize(template.subject, sampleContact);
  const body = personalize(template.body, sampleContact);

  return (
    <div className="rounded-xl border bg-card overflow-hidden">
      <div className="border-b bg-muted/40 px-4 py-3 space-y-1 text-sm">
        <div>
          <span className="text-muted-foreground">To: </span>
          <span className="font-medium">
            {sampleContact.name} &lt;{sampleContact.email}&gt;
          </span>
        </div>
        <div>
          <span className="text-muted-foreground">Subject: </span>
          <span className="font-semibold text-primary">{subject}</span>
        </div>
      </div>
      <div className="p-4 text-sm whitespace-pre-wrap leading-relaxed min-h-[280px]">
        {body}
      </div>
    </div>
  );
}
