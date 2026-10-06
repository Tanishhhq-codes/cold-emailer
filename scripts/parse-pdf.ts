import fs from "fs";
import path from "path";
import pdf from "pdf-parse";
import { CONTACTS_PATH, PDF_PATH } from "../lib/paths";
import type { Contact } from "../lib/types";

const TITLE_KEYWORDS = [
  "Associate Director HR",
  "Head HR",
  "Vice President - Talent Accelerator",
  "Associate Vice President Human Resources",
  "Deputy Head Head HR",
  "HR-Head",
  "HR & Location Head, India",
  "Head - Human Resources Global",
  "Head of Human Resources",
  "Head Of Talent Management",
  "Operations Leader and Head Transitions, L&DVFI",
  "Operations Leader and Head Transitions, L&D",
  "Head Recruitments",
  "Vice President Human Resources",
  "Sr. HR Executive (Technical Recruitment Head)",
  "Director Talent Acquisition (People Function)",
  "Head of HR",
  "Chief People Officer",
  "Chief Human Resources Officer",
  "Head Of Recruitment & HR Operation",
  "Associate Director- Talent Solutions",
  "Vice President and Global Head - Human Resources",
  "Associate Director, Talent Acquisition",
  "Director- HR",
  "General Manager & Head HR",
  "VP - People & Culture",
  "Director of People Operations, India",
  "Head HR - Global SaaS",
  "Director - Recruitment & Delivery (US Staffing)",
  "Head HR (India)",
  "VP - India, ME and APAC HR",
  "HR Head (Generalist)",
  "Director HR",
  "Director - HR",
  "Head of Talent Acquisition",
  "HR Director / Operations Head (India)",
  "Talent Acquisition Head",
  "Vice President - Human Resources",
  "Associate Vice President - Human Resources",
  "Vice President HR",
  "AVP Recruitments",
  "Associate Director Talent Acquisition",
  "Human Resources Director",
  "Senior Director, Talent Acquisition",
  "Director Talent Acquisition",
  "Senior Director Human Resources",
  "Head - Global HR",
  "HR Head",
  "Head HR, Novopay",
  "Senior Director & Regional Head - Human Resources",
  "Head - Human Resources Management",
  "Head-13x Talent",
  "PS to Chairman / Director - HR",
  "Global Head Human Resources",
  "Global HR Head",
  "Associate Director - Talent Acquisition",
  "HR Director",
  "VP - HR & Operations I We're Hiring!",
  "Director, Global head of L&D",
  "CIO & Head of HR",
  "Head - People & Culture",
  "Associate Director - HR",
  "VP - People Operations",
  "Director People Operations",
  "Chief HR Officer",
  "Global Head of HR",
  "Global Head of Talent Acquisition",
  "Executive Vice President - Human Resources",
  "Head Talent Acquisition",
  "Lead HR",
  "Head - People Operations",
  "Head - Human Resources",
  "Head of People",
  "Head People & Culture",
  "VP HR",
  "AVP HR",
  "VP - HR",
  "Head- HR",
  "HR Leader",
  "Head of Talent",
  "Head - TA",
  "Head Talent",
  "HR Manager",
  "Talent Acquisition Lead",
  "Head of Talent & Culture",
].sort((a, b) => b.length - a.length);

function parseTitleCompany(titleCompany: string): { title: string; company: string } {
  for (const kw of TITLE_KEYWORDS) {
    if (titleCompany.startsWith(kw)) {
      return { title: kw, company: titleCompany.slice(kw.length).trim() };
    }
  }

  const splitKeywords = [
    "Human Resources",
    "Talent Acquisition",
    "Recruitment",
    "People & Culture",
    "Talent",
    "Recruiments",
    "Leader",
    "Transitions",
    "L&D",
    "Director",
    "Head",
    "VP",
    "Vice President",
    "Manager",
    "Executive",
    "Officer",
    "Generalist",
    "HR",
  ];

  let bestIdx = -1;
  for (const skw of splitKeywords) {
    const idx = titleCompany.indexOf(skw);
    if (idx !== -1) {
      const endIdx = idx + skw.length;
      if (endIdx > bestIdx) bestIdx = endIdx;
    }
  }

  if (bestIdx !== -1 && bestIdx < titleCompany.length) {
    return {
      title: titleCompany.slice(0, bestIdx).trim(),
      company: titleCompany.slice(bestIdx).trim(),
    };
  }

  return { title: "HR Professional", company: titleCompany };
}

async function parseLeadsFromPdf(): Promise<Contact[]> {
  if (!fs.existsSync(PDF_PATH)) {
    throw new Error(`PDF not found at ${PDF_PATH}`);
  }

  const buffer = fs.readFileSync(PDF_PATH);
  const data = await pdf(buffer);
  const text = data.text.replace(/\s+/g, " ").trim();

  const emailPattern = /([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4})/g;
  const emails = [...text.matchAll(emailPattern)];

  interface RawLead {
    id: number;
    name: string;
    email: string;
    segment_before: string;
    email_end: number;
  }

  const rawLeads: RawLead[] = [];

  for (let i = 0; i < emails.length; i++) {
    const emailMatch = emails[i];
    let email = emailMatch[1];
    const emailStart = emailMatch.index ?? 0;
    const emailEnd = emailStart + email.length;

    const segment =
      i === 0
        ? text.slice(0, emailStart).trim()
        : text.slice(emails[i - 1].index! + emails[i - 1][1].length, emailStart).trim();

    const numMatches = [...segment.matchAll(/\d+/g)];
    let serial = i + 1;
    let namePart = segment;

    if (numMatches.length > 0) {
      const lastNum = numMatches[numMatches.length - 1];
      serial = parseInt(lastNum[0], 10);
      namePart = segment.slice((lastNum.index ?? 0) + lastNum[0].length).trim();
    }

    let name = namePart.trim();
    const nameWords = name.split(" ");
    if (nameWords.length > 0) {
      const firstNameLower = nameWords[0].toLowerCase();
      const emailUser = email.split("@")[0];
      const idx = emailUser.indexOf(firstNameLower);
      if (idx > 0) {
        const extra = emailUser.slice(0, idx);
        name = (name + extra).trim();
        email = email.slice(idx);
      }
    }

    rawLeads.push({
      id: serial,
      name,
      email,
      segment_before: segment,
      email_end: emailEnd,
    });
  }

  for (let i = 0; i < rawLeads.length; i++) {
    const curr = rawLeads[i];
    let titleCompany = "";

    if (i < rawLeads.length - 1) {
      const seg = rawLeads[i + 1].segment_before;
      const numMatches = [...seg.matchAll(/\d+/g)];
      titleCompany =
        numMatches.length > 0
          ? seg.slice(0, numMatches[numMatches.length - 1].index).trim()
          : seg;
    } else {
      titleCompany = text.slice(curr.email_end).trim();
    }

    const { title, company } = parseTitleCompany(titleCompany.replace(/,\s*$/, ""));
    const firstName = curr.name.split(" ")[0];

    (curr as RawLead & { title: string; company: string; firstName: string }).title = title;
    (curr as RawLead & { title: string; company: string; firstName: string }).company = company;
    (curr as RawLead & { title: string; company: string; firstName: string }).firstName = firstName;
  }

  return rawLeads.map((l) => {
    const lead = l as RawLead & { title: string; company: string; firstName: string };
    return {
      id: lead.id,
      sno: lead.id,
      name: lead.name,
      firstName: lead.firstName,
      email: lead.email,
      title: lead.title,
      company: lead.company,
      status: "pending" as const,
    };
  });
}

function convertExistingJson(): Contact[] {
  const existingPath = path.join(process.cwd(), "parsed_leads.json");
  if (!fs.existsSync(existingPath)) return [];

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

async function main() {
  fs.mkdirSync(path.dirname(CONTACTS_PATH), { recursive: true });

  let contacts: Contact[];
  try {
    contacts = await parseLeadsFromPdf();
    console.log(`Parsed ${contacts.length} contacts from PDF.`);
  } catch (err) {
    console.warn("PDF parse failed, falling back to parsed_leads.json:", err);
    contacts = convertExistingJson();
    console.log(`Loaded ${contacts.length} contacts from parsed_leads.json.`);
  }

  fs.writeFileSync(CONTACTS_PATH, JSON.stringify(contacts, null, 2), "utf-8");
  console.log(`Saved to ${CONTACTS_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
