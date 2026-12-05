import { NextRequest, NextResponse } from "next/server";
import {
  verifyServerAdminCredentials,
  createSignedAdminToken,
  type AdminAuthEnv,
} from "@/lib/server-admin-auth";

function getNodeEnv(): AdminAuthEnv {
  return {
    ADMIN_USERNAME: process.env.ADMIN_USERNAME,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
    ADMIN_PASSWORD_HASH: process.env.ADMIN_PASSWORD_HASH,
    ADMIN_AUTH_SECRET: process.env.ADMIN_AUTH_SECRET,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { username?: unknown; password?: unknown };
    const username = typeof body.username === "string" ? body.username : "";
    const password = typeof body.password === "string" ? body.password : "";

    const env = getNodeEnv();
    const valid = await verifyServerAdminCredentials(username, password, env);
    if (!valid) {
      return NextResponse.json(
        { success: false, error: "Invalid username or password." },
        { status: 401 }
      );
    }

    const token = await createSignedAdminToken(username, env);
    return NextResponse.json({ success: true, token });
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid authentication request." },
      { status: 400 }
    );
  }
}
