import fs from "fs";
import { ENV_PATH, RESUME_PATH } from "./paths";
import type { Settings } from "./types";

function parseEnvFile(content: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    result[key] = value;
  }
  return result;
}

export function readSettings(): Settings {
  let gmailUser = process.env.GMAIL_USER ?? "";
  let gmailAppPassword = process.env.GMAIL_APP_PASSWORD ?? "";

  if (fs.existsSync(ENV_PATH)) {
    const env = parseEnvFile(fs.readFileSync(ENV_PATH, "utf-8"));
    gmailUser = env.GMAIL_USER ?? gmailUser;
    gmailAppPassword = env.GMAIL_APP_PASSWORD ?? gmailAppPassword;
  }

  return {
    gmailUser,
    gmailAppPassword,
    resumePath: RESUME_PATH,
  };
}

export function writeSettings(settings: Partial<Settings>): void {
  const current = readSettings();
  const next = { ...current, ...settings };

  const lines = [
    `GMAIL_USER=${next.gmailUser}`,
    `GMAIL_APP_PASSWORD=${next.gmailAppPassword}`,
    "",
  ];
  fs.writeFileSync(ENV_PATH, lines.join("\n"), "utf-8");

  process.env.GMAIL_USER = next.gmailUser;
  process.env.GMAIL_APP_PASSWORD = next.gmailAppPassword;
}

export function resumeExists(): boolean {
  return fs.existsSync(RESUME_PATH);
}
