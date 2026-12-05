import {
  parseCmatResponseSheetHtml,
  validateCmatResponseUrl,
} from "../../lib/cmat-response-parser";

type PagesFunction = (context: { request: Request }) => Response | Promise<Response>;

export const onRequestPost: PagesFunction = async ({ request }) => {
  try {
    const body = (await request.json()) as { url?: unknown; html?: unknown };
    let pageHtml = typeof body.html === "string" ? body.html : "";

    if (!pageHtml) {
      const urlStr = typeof body.url === "string" ? body.url : "";
      const validation = validateCmatResponseUrl(urlStr);
      if (!validation.valid || !validation.normalizedUrl) {
        return Response.json(
          { error: validation.error || "Invalid CMAT response sheet URL." },
          { status: 400 }
        );
      }

      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 15000);
        const response = await fetch(validation.normalizedUrl, {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
            Accept:
              "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-IN,en;q=0.9",
          },
          signal: controller.signal,
        });
        clearTimeout(timer);

        if (!response.ok) {
          return Response.json(
            {
              error:
                "Could not fetch that NTA CMAT response sheet link directly. Please use 'Paste HTML source' below (open your link, press Ctrl+U / View Page Source, copy all, and paste it here).",
              suggestHtmlFallback: true,
            },
            { status: 422 }
          );
        }

        pageHtml = await response.text();
      } catch {
        return Response.json(
          {
            error:
              "Could not reach the NTA response sheet server directly. Please use 'Paste HTML source' below (open your link, View Page Source, copy all, and paste it here).",
            suggestHtmlFallback: true,
          },
          { status: 422 }
        );
      }
    }

    const parsed = parseCmatResponseSheetHtml(pageHtml);
    if (!parsed.ok) {
      return Response.json(
        { error: parsed.error, suggestHtmlFallback: true },
        { status: 422 }
      );
    }

    return Response.json({
      success: true,
      data: parsed.data,
    });
  } catch {
    return Response.json(
      { error: "Could not read that request. Please try again or enter marks manually." },
      { status: 400 }
    );
  }
};
