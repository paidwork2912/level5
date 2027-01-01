import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { z } from "zod";
import { Notice } from "../../db.js";

const uploadDirectory = fileURLToPath(new URL("../../uploads/notices/", import.meta.url));
const maxImageBytes = 4 * 1024 * 1024;
const imageTypes = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export const noticeFieldsSchema = z.object({
  title: z.string().trim().max(180).optional().default(""),
  titleMr: z.string().trim().max(180).optional().default(""),
  message: z.string().trim().max(1200).optional().default(""),
  messageMr: z.string().trim().max(1200).optional().default(""),
  active: z.boolean().optional().default(true),
  position: z.number().int().min(1).max(3),
}).strict();

export function toPublicNotice(record) {
  const { _id, __v, ...notice } = record?.toObject ? record.toObject() : record;
  return { ...notice, id: String(_id) };
}

export async function saveNoticeImage(dataUrl) {
  if (typeof dataUrl !== "string") throw new Error("Choose a JPG, PNG, or WebP image.");
  const match = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!match) throw new Error("Choose a JPG, PNG, or WebP image.");
  const [, mimeType, encoded] = match;
  const bytes = Buffer.from(encoded, "base64");
  if (!bytes.length || bytes.length > maxImageBytes) throw new Error("Notice images must be smaller than 4 MB.");
  const validSignature = mimeType === "image/jpeg"
    ? bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
    : mimeType === "image/png"
      ? bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
      : bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
  if (!validSignature) throw new Error("The image content does not match its file type.");
  await mkdir(uploadDirectory, { recursive: true });
  const filename = `${randomUUID()}${imageTypes[mimeType]}`;
  await writeFile(join(uploadDirectory, filename), bytes, { flag: "wx" });
  return `/api/uploads/notices/${filename}`;
}

export async function removeNoticeImage(imageUrl) {
  const filename = String(imageUrl || "").split("/").pop();
  if (!/^[-\w]+\.(?:jpg|png|webp)$/.test(filename)) return;
  try { await unlink(join(uploadDirectory, filename)); } catch (error) { if (error?.code !== "ENOENT") throw error; }
}

