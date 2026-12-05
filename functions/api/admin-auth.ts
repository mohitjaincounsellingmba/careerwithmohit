import {
  verifyServerAdminCredentials,
  createSignedAdminToken,
  type AdminAuthEnv,
} from "../../lib/server-admin-auth";

type PagesFunction<Bindings = Record<string, unknown>> = (context: {
  request: Request;
  env: Bindings;
}) => Response | Promise<Response>;

export const onRequestPost: PagesFunction<AdminAuthEnv> = async ({ request, env }) => {
  try {
    const body = (await request.json()) as { username?: unknown; password?: unknown };
    const username = typeof body.username === "string" ? body.username : "";
    const password = typeof body.password === "string" ? body.password : "";

    const valid = await verifyServerAdminCredentials(username, password, env);
    if (!valid) {
      return Response.json(
        { success: false, error: "Invalid username or password." },
        { status: 401 }
      );
    }

    const token = await createSignedAdminToken(username, env);
    return Response.json({ success: true, token });
  } catch {
    return Response.json(
      { success: false, error: "Invalid authentication request." },
      { status: 400 }
    );
  }
};
