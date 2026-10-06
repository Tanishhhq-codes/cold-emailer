"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, X } from "lucide-react";

interface AddContactFormProps {
  onAdded: () => void;
}

export function AddContactForm({ onAdded }: AddContactFormProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const reset = () => {
    setName("");
    setEmail("");
    setTitle("");
    setCompany("");
    setError("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const res = await fetch("/api/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, title, company }),
    });

    const data = await res.json();
    setSaving(false);

    if (!res.ok) {
      setError(data.error ?? "Failed to add contact");
      return;
    }

    reset();
    setOpen(false);
    onAdded();
  };

  if (!open) {
    return (
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" /> Add Contact Manually
      </Button>
    );
  }

  return (
    <div className="rounded-xl border bg-card p-4 space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-sm">Add a contact manually</h3>
        <Button variant="ghost" size="icon" onClick={() => { setOpen(false); reset(); }}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium mb-1 block">Name *</label>
          <Input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Tanishiq Jaiswal"
          />
        </div>
        <div>
          <label className="text-xs font-medium mb-1 block">Email *</label>
          <Input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. jaiswaltanishq10@gmail.com"
          />
        </div>
        <div>
          <label className="text-xs font-medium mb-1 block">Title</label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. HR Director"
          />
        </div>
        <div>
          <label className="text-xs font-medium mb-1 block">Company</label>
          <Input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="e.g. Acme Corp"
          />
        </div>

        {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}

        <div className="sm:col-span-2 flex gap-2">
          <Button type="submit" disabled={saving}>
            {saving ? "Adding..." : "Add Contact"}
          </Button>
          <Button type="button" variant="outline" onClick={() => { setOpen(false); reset(); }}>
            Cancel
          </Button>
        </div>
      </form>

      <p className="text-xs text-muted-foreground">
        Tip: Add your own email here first, then use the Send button to test the full template before bulk sending.
      </p>
    </div>
  );
}
