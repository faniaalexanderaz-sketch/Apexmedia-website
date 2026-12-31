import { rotta } from "@/lib/rotta";
import { chiudiSessione } from "@/lib/sessione";
export const POST = rotta(async () => void (await chiudiSessione()));
