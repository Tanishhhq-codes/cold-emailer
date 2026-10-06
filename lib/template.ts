import fs from "fs";
import { TEMPLATE_PATH } from "./paths";
import type { Contact, EmailTemplate } from "./types";

const DEFAULT_TEMPLATE: EmailTemplate = {
  subject: "Internship inquiry — Tanishiq Jaiswal",
  body: `Hi {{firstName}},

Hope you're doing well.

I'm Tanishiq Jaiswal, a third year Computer Science student specializing in Cloud Computing at SRM University.

I'm currently looking for internship opportunities and honestly, I'm not limiting myself to one specific domain right now. I enjoy exploring different corners of tech and learning by building. Over the past year, I've worked on everything from React web apps and Rust CLI tools to Solana smart contracts, Linux systems, and community projects.

Recently, I was selected for the Rektoff Solana Rust Security Bootcamp, where I've been diving deeper into Rust, systems programming, and security. Outside of coding, I help run a Web3 community at college and recently started a running club in my city that has grown to 90+ members.

I know I'm still early in my journey, but I'm someone who learns fast, enjoys figuring things out, and genuinely loves building things.

I've attached my resume in case there's any internship opportunity that might be a fit. I'd really appreciate your consideration.

Thanks for your time, and I hope to hear from you.

Best,
Tanishiq Jaiswal

📍 Meerut, India
📞 +91 87555 58748
✉️ jaiswaltanishq10@gmail.com
🌐 tanishhq.tech
💻 github.com/Tanishhhq-codes
💼 linkedin.com/in/tanishiq-jaiswal`,
};

export function readTemplate(): EmailTemplate {
  if (!fs.existsSync(TEMPLATE_PATH)) {
    writeTemplate(DEFAULT_TEMPLATE);
    return DEFAULT_TEMPLATE;
  }
  return JSON.parse(fs.readFileSync(TEMPLATE_PATH, "utf-8")) as EmailTemplate;
}

export function writeTemplate(template: EmailTemplate): void {
  fs.writeFileSync(TEMPLATE_PATH, JSON.stringify(template, null, 2), "utf-8");
}

export function personalizeText(text: string, contact: Contact): string {
  return text
    .replace(/\{\{firstName\}\}/g, contact.firstName)
    .replace(/\{\{company\}\}/g, contact.company)
    .replace(/\{\{name\}\}/g, contact.name)
    .replace(/\{\{title\}\}/g, contact.title)
    .replace(/\{\{email\}\}/g, contact.email);
}

export function renderEmail(contact: Contact, template?: EmailTemplate) {
  const t = template ?? readTemplate();
  return {
    subject: personalizeText(t.subject, contact),
    body: personalizeText(t.body, contact),
  };
}
