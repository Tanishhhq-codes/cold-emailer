import fs from "fs";
import path from "path";
import { CONTACTS_PATH, TEMPLATE_PATH } from "../lib/paths";
import { writeTemplate } from "../lib/template";
import type { Contact } from "../lib/types";

function convertExistingJson(): Contact[] {
  const existingPath = path.join(process.cwd(), "parsed_leads.json");
  const raw = JSON.parse(fs.readFileSync(existingPath, "utf-8")) as Array<{
    id: number;
    name: string;
    email: string;
    title: string;
    company: string;
  }>;

  return raw.map((l) => ({
    id: l.id,
    sno: l.id,
    name: l.name,
    firstName: l.name.split(" ")[0],
    email: l.email,
    title: l.title,
    company: l.company,
    status: "pending" as const,
  }));
}

fs.mkdirSync(path.dirname(CONTACTS_PATH), { recursive: true });

if (!fs.existsSync(CONTACTS_PATH)) {
  const contacts = convertExistingJson();
  fs.writeFileSync(CONTACTS_PATH, JSON.stringify(contacts, null, 2), "utf-8");
  console.log(`Created contacts.json with ${contacts.length} contacts`);
}

if (!fs.existsSync(TEMPLATE_PATH)) {
  writeTemplate({
    subject: "Opportunity to connect — {{firstName}}",
    body: `Hi {{firstName}},

Hope you're doing well.

I'm Tanishiq Jaiswal, a third year Computer Science student passionate about software engineering and building impactful products.

I came across your work at {{company}} and would love to connect to learn more about your journey in HR and talent acquisition.

Would you be open to a brief 15-minute chat sometime this week?

Best regards,
Tanishiq Jaiswal`,
  });
  console.log("Created default template.json");
}
