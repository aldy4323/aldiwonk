import { createServerFn } from "@tanstack/react-start";
import * as fs from "node:fs";
import * as path from "node:path";

export interface AudioUploadResult {
  success: boolean;
  url?: string;
  fileName?: string;
  sizeBytes?: number;
  error?: string;
}

export const uploadAudioFn = createServerFn({ method: "POST" })
  .validator((data: { fileName: string; fileBase64: string; mimeType?: string }) => data)
  .handler(async ({ data }): Promise<AudioUploadResult> => {
    try {
      const { fileName, fileBase64 } = data;
      if (!fileName || !fileBase64) {
        return { success: false, error: "File audio tidak valid atau kosong." };
      }

      // Check max size (allow up to 35MB)
      const base64Data = fileBase64.replace(/^data:[^;]+;base64,/, "");
      const buffer = Buffer.from(base64Data, "base64");
      const MAX_SIZE = 35 * 1024 * 1024; // 35MB
      if (buffer.length > MAX_SIZE) {
        return {
          success: false,
          error: "Ukuran audio melebihi batas maksimal 35MB.",
        };
      }

      // Sanitize extension
      const rawExt = path.extname(fileName).toLowerCase() || ".mp3";
      const allowedExts = [".mp3", ".ogg", ".wav", ".m4a", ".aac"];
      const ext = allowedExts.includes(rawExt) ? rawExt : ".mp3";

      // Sanitize base name
      const rawBase = path.basename(fileName, rawExt).replace(/[^a-zA-Z0-9_-]/g, "_").toLowerCase();
      const safeBase = rawBase.slice(0, 40) || "relaksasi";
      const finalFileName = `audio-${Date.now()}-${safeBase}${ext}`;

      const targetDir = path.join(process.cwd(), "public", "uploads", "audio");
      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }

      const filePath = path.join(targetDir, finalFileName);
      fs.writeFileSync(filePath, buffer);

      const publicUrl = `/uploads/audio/${finalFileName}`;

      return {
        success: true,
        url: publicUrl,
        fileName: finalFileName,
        sizeBytes: buffer.length,
      };
    } catch (err: any) {
      console.error("[UploadAudioFn] Error saving audio file:", err);
      return {
        success: false,
        error: err?.message || "Terjadi kesalahan saat menyimpan file audio ke server.",
      };
    }
  });
