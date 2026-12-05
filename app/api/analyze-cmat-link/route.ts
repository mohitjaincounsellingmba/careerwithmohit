import { NextRequest, NextResponse } from "next/server";
import {
  parseCmatResponseSheetHtml,
  validateCmatResponseUrl,
} from "@/lib/cmat-response-parser";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { url, html } = body as { url?: unknown; html?: unknown };

    let pageHtml = typeof html === "string" ? html : "";

    if (!pageHtml) {
      const urlStr = typeof url === "string" ? url : "";
      const validation = validateCmatResponseUrl(urlStr);
      if (!validation.valid || !validation.normalizedUrl) {
        return NextResponse.json(
          { error: validation.error || "Invalid CMAT response sheet URL." },
          { status: 400 }
        );
      }

      try {
        const response = await fetch(validation.normalizedUrl, {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
            Accept:
              "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-IN,en;q=0.9",
          },
          signal: AbortSignal.timeout(15000),
        });

        if (!response.ok) {
          return NextResponse.json(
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
        return NextResponse.json(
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
      return NextResponse.json(
        { error: parsed.error, suggestHtmlFallback: true },
        { status: 422 }
      );
    }

    return NextResponse.json({
      success: true,
      data: parsed.data,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not read that request. Please try again or enter marks manually." },
      { status: 400 }
    );
  }
}
