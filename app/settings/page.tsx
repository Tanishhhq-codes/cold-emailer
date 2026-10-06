"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, CheckCircle, FileText } from "lucide-react";

export default function SettingsPage() {
  const [gmailUser, setGmailUser] = useState("");
  const [gmailAppPassword, setGmailAppPassword] = useState("");
  const [hasPassword, setHasPassword] = useState(false);
  const [resumeExists, setResumeExists] = useState(false);
  const [testEmail, setTestEmail] = useState("");
  const [testFirstName, setTestFirstName] = useState("Tanishiq");
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        setGmailUser(data.gmailUser ?? "");
        setHasPassword(data.hasPassword);
        setResumeExists(data.resumeExists);
        setTestEmail(data.gmailUser ?? "");
      });
  }, []);

  const save = async () => {
    setSaving(true);
    setError("");
    setMessage("");
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gmailUser, gmailAppPassword }),
    });
    setSaving(false);
    if (res.ok) {
      setMessage("Settings saved to .env.local");
      setHasPassword(Boolean(gmailAppPassword) || hasPassword);
      setGmailAppPassword("");
    } else {
      const data = await res.json();
      setError(data.error ?? "Save failed");
    }
  };

  const testConnection = async () => {
    setTesting(true);
    setError("");
    setMessage("");
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "test", testEmail, firstName: testFirstName }),
    });
    const data = await res.json();
    setTesting(false);
    if (res.ok) {
      setMessage(data.message);
    } else {
      setError(data.error ?? "Test failed");
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Configure Gmail SMTP and resume attachment
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Gmail Configuration</CardTitle>
          <CardDescription>
            Use a Gmail App Password (not your regular password). Generate one at{" "}
            <a
              href="https://myaccount.google.com/apppasswords"
              target="_blank"
              rel="noreferrer"
              className="text-primary underline"
            >
              myaccount.google.com/apppasswords
            </a>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Gmail Address</label>
            <Input
              type="email"
              value={gmailUser}
              onChange={(e) => setGmailUser(e.target.value)}
              placeholder="your.email@gmail.com"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">
              App Password {hasPassword && !gmailAppPassword && "(already set — leave blank to keep)"}
            </label>
            <Input
              type="password"
              value={gmailAppPassword}
              onChange={(e) => setGmailAppPassword(e.target.value)}
              placeholder="16-character app password"
            />
          </div>
          <Button onClick={save} disabled={saving}>
            {saving ? "Saving..." : "Save Settings"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Send Test Email</CardTitle>
          <CardDescription>
            Sends your full internship template (with resume attached) to any email — use your own
            address first to preview before bulk sending.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Send test to</label>
            <Input
              type="email"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              placeholder="jaiswaltanishq10@gmail.com"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Preview first name in greeting</label>
            <Input
              value={testFirstName}
              onChange={(e) => setTestFirstName(e.target.value)}
              placeholder="Tanishiq"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Used for &quot;Hi {"{{firstName}}"}&quot; — set to your name when testing on yourself.
            </p>
          </div>
          <Button variant="outline" onClick={testConnection} disabled={testing}>
            {testing ? "Sending..." : "Send Full Template Test"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Resume Attachment</CardTitle>
          <CardDescription>
            Place your resume PDF at <code className="text-primary">public/resume.pdf</code> — it
            will be attached to every outbound email automatically.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-sm">
            <FileText className="h-4 w-4" />
            {resumeExists ? (
              <span className="text-emerald-600 flex items-center gap-1">
                <CheckCircle className="h-4 w-4" /> resume.pdf found
              </span>
            ) : (
              <span className="text-amber-600 flex items-center gap-1">
                <AlertCircle className="h-4 w-4" /> resume.pdf not found — add it to /public
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      {message && (
        <p className="text-sm text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3">
          {message}
        </p>
      )}
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          {error}
        </p>
      )}
    </div>
  );
}
