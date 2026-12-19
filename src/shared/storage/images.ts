import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { getEnv } from "../config/env";
import { messages } from "../i18n/fr";
import { AppError } from "../lib/errors";

const MAX_BYTES = 5 * 1024 * 1024;
const FILE_NAME = /^[0-9a-f-]{36}\.(jpg|png|webp)$/;

const CONTENT_TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;
type Extension = keyof typeof CONTENT_TYPES;

/** Detects the real image type from magic bytes, never from the client-supplied name or MIME. */
function detectExtension(bytes: Uint8Array): Extension | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (png.every((b, i) => bytes[i] === b)) return "png";
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  return null;
}

function resolveInsideUploadDir(fileName: string): string {
  const dir = path.resolve(getEnv().UPLOAD_DIR);
  const full = path.resolve(dir, fileName);
  if (path.dirname(full) !== dir) {
    throw new AppError("validation", messages.errors.invalidImage);
  }
  return full;
}

/** Validates and stores an uploaded image, returning the generated file name. */
export async function saveImage(file: File): Promise<string> {
  if (file.size === 0 || file.size > MAX_BYTES) {
    throw new AppError("validation", messages.errors.invalidImage, {
      image: [messages.errors.invalidImage],
    });
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const extension = detectExtension(bytes);
  if (!extension) {
    throw new AppError("validation", messages.errors.invalidImage, {
      image: [messages.errors.invalidImage],
    });
  }
  const fileName = `${randomUUID()}.${extension}`;
  const target = resolveInsideUploadDir(fileName);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, bytes);
  return fileName;
}

export async function deleteImage(fileName: string | null): Promise<void> {
  if (!fileName || !FILE_NAME.test(fileName)) return;
  await unlink(resolveInsideUploadDir(fileName)).catch(() => undefined);
}

export async function readImage(
  fileName: string,
): Promise<{ bytes: Buffer; contentType: string } | null> {
  const match = FILE_NAME.exec(fileName);
  if (!match) return null;
  try {
    const bytes = await readFile(resolveInsideUploadDir(fileName));
    return { bytes, contentType: CONTENT_TYPES[match[1] as Extension] };
  } catch {
    return null;
  }
}
