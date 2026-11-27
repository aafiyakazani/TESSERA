import { mkdir, readFile, writeFile } from "node:fs/promises";
import { rm } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";

/**
 * Private file storage. Files live outside /public and are only served through
 * /api/files/[id], which checks who is asking. To use S3 or Supabase Storage in
 * production, replace these three functions; nothing else touches the disk.
 */
const ROOT = process.env.STORAGE_DIR ? path.resolve(process.env.STORAGE_DIR) : path.join(process.cwd(), "storage");

const safe = (rel: string) => !(rel.includes("/") || rel.includes("\\") || rel.includes(".."));

export async function putFile(bytes: Buffer, ext: string): Promise<string> {
  const rel = `${randomBytes(18).toString("hex")}${ext}`;
  await mkdir(ROOT, { recursive: true });
  await writeFile(path.join(ROOT, rel), bytes, { mode: 0o600 });
  return rel;
}

export async function getFile(rel: string): Promise<Buffer> {
  if (!safe(rel)) throw new Error("Bad path");
  return readFile(path.join(ROOT, rel));
}

export async function removeStoredFile(rel: string): Promise<void> {
  if (!safe(rel)) return;
  await rm(path.join(ROOT, rel), { force: true });
}
