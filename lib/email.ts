import fs from "fs";
import nodemailer from "nodemailer";
import { renderEmail } from "./template";
import { readSettings, resumeExists } from "./settings";
import type { Contact } from "./types";

export async function createTransporter() {
  const { gmailUser, gmailAppPassword } = readSettings();

  if (!gmailUser || !gmailAppPassword) {
    throw new Error("Gmail credentials not configured. Add them in Settings.");
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: gmailUser,
      pass: gmailAppPassword,
    },
  });
}

export async function sendEmailToContact(contact: Contact) {
  const { gmailUser } = readSettings();
  const transporter = await createTransporter();
  const { subject, body } = renderEmail(contact);

  const attachments: nodemailer.SendMailOptions["attachments"] = [];
  if (resumeExists()) {
    attachments.push({
      filename: "Tanishiq_Jaiswal_Resume.pdf",
      path: readSettings().resumePath,
    });
  }

  await transporter.sendMail({
    from: gmailUser,
    to: contact.email,
    subject,
    text: body,
    attachments,
  });

  return { subject, body };
}

export async function sendTestEmail(to: string, firstName = "Tanishiq") {
  const { gmailUser } = readSettings();
  const transporter = await createTransporter();

  const sampleContact: Contact = {
    id: 0,
    sno: 0,
    name: firstName,
    firstName,
    email: to,
    title: "Test Contact",
    company: "Test Company",
    status: "pending",
  };

  const { subject, body } = renderEmail(sampleContact);

  const attachments: nodemailer.SendMailOptions["attachments"] = [];
  if (resumeExists()) {
    attachments.push({
      filename: "Tanishiq_Jaiswal_Resume.pdf",
      path: readSettings().resumePath,
    });
  }

  await transporter.sendMail({
    from: gmailUser,
    to,
    subject: `[TEST] ${subject}`,
    text: body,
    attachments,
  });
}

export function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
