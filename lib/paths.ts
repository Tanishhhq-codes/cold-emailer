import path from "path";

export const ROOT_DIR = process.cwd();
export const DATA_DIR = path.join(ROOT_DIR, "data");
export const CONTACTS_PATH = path.join(DATA_DIR, "contacts.json");
export const TEMPLATE_PATH = path.join(DATA_DIR, "template.json");
export const ENV_PATH = path.join(ROOT_DIR, ".env.local");
export const RESUME_PATH = path.join(ROOT_DIR, "public", "resume.pdf");
export const PDF_PATH = path.join(ROOT_DIR, "HR_LIST 300 (1).pdf");
