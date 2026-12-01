import { NextResponse, type NextRequest } from "next/server";
import { chiudiSessione } from "@/lib/sessione";

export async function POST(req: NextRequest) {
  await chiudiSessione();
  return NextResponse.redirect(new URL("/", req.nextUrl.origin), 303);
}
