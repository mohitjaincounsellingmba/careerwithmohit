interface Env {
  RESEND_API_KEY?: string;
}
type PagesFunction<Bindings = Record<string, unknown>> = (context: { request: Request; env: Bindings }) => Response | Promise<Response>;

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const websiteUrl = typeof body.websiteUrl === "string" ? body.websiteUrl.trim() : "";
    const collaborationType = typeof body.collaborationType === "string" ? body.collaborationType.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!name || !email || !websiteUrl) {
      return Response.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (!env.RESEND_API_KEY) {
      return Response.json({ error: "Email delivery is not configured" }, { status: 503 });
    }

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeWebsite = escapeHtml(websiteUrl);
    const safeType = escapeHtml(collaborationType);
    const safeMessage = escapeHtml(message).replace(/\n/g, "<br/>");

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Backlink Bot <notifications@resend.dev>",
        to: ["advik.mohit.jain@gmail.com"],
        subject: `Backlink Request: ${websiteUrl.replace(/[\r\n]+/g, " ").slice(0, 120)}`,
        html: `<h2>New collaboration request</h2><p><b>Name:</b> ${safeName}</p><p><b>Email:</b> ${safeEmail}</p><p><b>Website:</b> ${safeWebsite}</p><p><b>Type:</b> ${safeType}</p><p>${safeMessage}</p>`,
      }),
    });
    if (!response.ok) return Response.json({ error: "Could not send request" }, { status: 502 });
    return Response.json({ success: true });
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
};
