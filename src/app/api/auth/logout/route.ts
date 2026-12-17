import { endSession } from "@/lib/auth/session";

async function signOut() {
  await endSession();
  // Location relativo: atrás do nginx, `request.url` traz `localhost:3000`, não o domínio do portal.
  // 303 força GET no destino mesmo após POST.
  return new Response(null, { status: 303, headers: { Location: "/" } });
}

export async function POST() {
  return signOut();
}

export async function GET() {
  return signOut();
}
