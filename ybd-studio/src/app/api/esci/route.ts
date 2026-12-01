import { NextResponse } from "next/server";
import { chiudiSessione } from "@/lib/sessione";
import { SITO } from "@/lib/sito";

export async function POST() {
  await chiudiSessione();
  return NextResponse.redirect(new URL("/", SITO.url), 303);
}
