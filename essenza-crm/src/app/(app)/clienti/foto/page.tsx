import type { Metadata } from "next";
import { PhotoImport } from "@/components/clients/PhotoImport";
import { photoImportReady } from "@/lib/actions/photo-import";
import { requirePageUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "拍照导入 · Foto del quaderno" };
// leggere una pagina scritta a mano può richiedere fino a un minuto
export const maxDuration = 120;

export default async function PhotoImportPage() {
  await requirePageUser(["admin", "titolare"]);
  return <PhotoImport ready={await photoImportReady()} />;
}
