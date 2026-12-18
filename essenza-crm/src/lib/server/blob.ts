import "server-only";

/* Vercel Blob: allegati e backup sono file PRIVATI (access: "private").
   Senza BLOB_READ_WRITE_TOKEN (es. in locale) gli allegati sono spenti e il backup
   si può solo scaricare. */

export function blobEnabled(): boolean {
  return !!process.env.BLOB_READ_WRITE_TOKEN;
}

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
export const UPLOAD_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif", "application/pdf"];
