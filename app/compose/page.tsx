"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TemplatePreview } from "@/components/TemplatePreview";
import type { Contact, EmailTemplate } from "@/lib/types";

const SAMPLE_CONTACT: Contact = {
  id: 1,
  sno: 1,
  name: "Akanksha Puri",
  firstName: "Akanksha",
  email: "akanksha.puri@sourcefuse.com",
  title: "Associate Director HR",
  company: "SourceFuse Technologies",
  status: "pending",
};

export default function ComposePage() {
  const [template, setTemplate] = useState<EmailTemplate>({ subject: "", body: "" });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/template")
      .then((r) => r.json())
      .then(setTemplate);
  }, []);

  const save = async () => {
    setSaving(true);
    setSaved(false);
    const res = await fetch("/api/template", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(template),
    });
    setSaving(false);
    if (res.ok) setSaved(true);
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold">Compose</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Edit your email template. Variables:{" "}
            <code className="text-primary">{"{{firstName}}"}</code>,{" "}
            <code className="text-primary">{"{{company}}"}</code>,{" "}
            <code className="text-primary">{"{{name}}"}</code>,{" "}
            <code className="text-primary">{"{{title}}"}</code>
          </p>
        </div>
        <div className="flex items-center gap-2">
          {saved && <span className="text-sm text-emerald-600">Saved!</span>}
          <Button onClick={save} disabled={saving}>
            {saving ? "Saving..." : "Save Template"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Subject</label>
            <Input
              value={template.subject}
              onChange={(e) => setTemplate({ ...template, subject: e.target.value })}
              placeholder="e.g. Opportunity to connect — {{firstName}}"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Body</label>
            <textarea
              rows={18}
              value={template.body}
              onChange={(e) => setTemplate({ ...template, body: e.target.value })}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
              placeholder="Hi {{firstName}},&#10;&#10;Hope you're doing well..."
            />
          </div>
        </div>

        <div>
          <p className="text-sm font-medium mb-3">Live Preview</p>
          <TemplatePreview template={template} sampleContact={SAMPLE_CONTACT} />
        </div>
      </div>
    </div>
  );
}
