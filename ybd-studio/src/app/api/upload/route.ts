import { NextResponse, type NextRequest } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { sessione } from "@/lib/sessione";

/**
 * Caricamento dei file direttamente su Vercel Blob (logo del cliente, video finito dell'admin).
 * Serve BLOB_READ_WRITE_TOKEN (si crea da solo collegando un Blob store al progetto su Vercel).
 */
export async function POST(req: NextRequest) {
  const corpo = (await req.json()) as HandleUploadBody;
  try {
    const risposta = await handleUpload({
      body: corpo,
      request: req,
      onBeforeGenerateToken: async (percorso) => {
        const chi = await sessione();
        if (!chi) throw new Error("Non sei entrato");
        const video = percorso.startsWith("video/");
        if (video && !chi.admin) throw new Error("Solo l'admin carica i video");
        return {
          allowedContentTypes: video
            ? ["video/mp4", "video/quicktime", "video/webm", "application/zip"]
            : ["image/png", "image/jpeg", "image/svg+xml", "image/webp", "application/pdf"],
          maximumSizeInBytes: video ? 500 * 1024 * 1024 : 10 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
      onUploadCompleted: async () => {},
    });
    return NextResponse.json(risposta);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
