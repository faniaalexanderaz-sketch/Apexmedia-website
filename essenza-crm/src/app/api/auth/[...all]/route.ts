import { getAuth } from "@/lib/server/auth";

async function handle(req: Request) {
  const auth = await getAuth();
  return auth.handler(req);
}

export const GET = handle;
export const POST = handle;
