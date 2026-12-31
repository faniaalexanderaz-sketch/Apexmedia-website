import { redirect } from "next/navigation";
import { sessione } from "@/lib/sessione";
export default async function Inizio() {
  redirect((await sessione()) ? "/oggi" : "/entra");
}
