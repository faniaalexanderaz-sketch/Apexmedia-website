import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/* Tutte le pagine sono protette: senza cookie di sessione si va al login.
   Il controllo vero (sessione valida, ruolo) si fa lato server in ogni pagina e azione. */
export function middleware(req: NextRequest) {
  const cookie = getSessionCookie(req, { cookiePrefix: "essenza" });
  if (!cookie) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!login|api/auth|api/backup|_next/static|_next/image|icons|manifest.webmanifest|sw.js|offline.html|favicon.ico|robots.txt).*)"],
};
