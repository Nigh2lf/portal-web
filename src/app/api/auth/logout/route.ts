import { NextResponse, type NextRequest } from "next/server";
import { endSession } from "@/lib/auth/session";

async function signOut(request: NextRequest) {
  await endSession();
  // 303 força GET no destino mesmo após POST.
  return NextResponse.redirect(new URL("/", request.url), 303);
}

export async function POST(request: NextRequest) {
  return signOut(request);
}

export async function GET(request: NextRequest) {
  return signOut(request);
}
