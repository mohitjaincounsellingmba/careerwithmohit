export type CmatSectionKey = "qt" | "lr" | "lc" | "ga" | "ie";
export type CmatShiftKey = "overall" | "shift1" | "shift2";

export interface CmatSectionParseResult {
  correct: number;
  wrong: number;
  unattempted: number;
  totalQuestions: number;
  rawScore: number;
}

export interface ParsedCmatResponse {
  detectedShift: CmatShiftKey;
  totalFetched: number;
  answeredCount: number;
  sections: Record<CmatSectionKey, CmatSectionParseResult>;
  totalRawScore: number;
}

export const CMAT_SECTION_ORDER: CmatSectionKey[] = ["qt", "lr", "lc", "ga", "ie"];

export function validateCmatResponseUrl(rawUrl: string): {
  valid: boolean;
  normalizedUrl?: string;
  error?: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: "Please paste your CMAT 2027 response sheet URL first." };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error:
        "That doesn't look like a valid URL. Make sure it starts with https:// and comes from nta.ac.in, cmat.nta.nic.in, or digialm.com.",
    };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      valid: false,
      error: "Please enter a valid web link starting with https:// or http://.",
    };
  }

  const host = parsed.hostname.toLowerCase();
  const isOfficialHost =
    host === "nta.ac.in" ||
    host.endsWith(".nta.ac.in") ||
    host === "nta.nic.in" ||
    host.endsWith(".nta.nic.in") ||
    host === "ntaonline.in" ||
    host.endsWith(".ntaonline.in") ||
    host === "digialm.com" ||
    host.endsWith(".digialm.com");

  if (!isOfficialHost) {
    return {
      valid: false,
      error:
        "Only official NTA CMAT response sheet links from nta.ac.in, cmat.nta.nic.in, ntaonline.in, or digialm.com are supported.",
    };
  }

  return { valid: true, normalizedUrl: parsed.toString() };
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function stripTags(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  );
}

function classifyCmatSectionLabel(labelText: string): CmatSectionKey | null {
  const lower = labelText.toLowerCase();
  if (
    lower.includes("innovation") ||
    lower.includes("entrepreneurship") ||
    /\bi\s*&\s*e\b/.test(lower)
  ) {
    return "ie";
  }
  if (lower.includes("general awareness") || /\bgk\b/.test(lower) || /\bga\b/.test(lower)) {
    return "ga";
  }
  if (lower.includes("language") || lower.includes("comprehension") || /\bverbal\b/.test(lower)) {
    return "lc";
  }
  if (lower.includes("logical") || /\blr\b/.test(lower)) {
    return "lr";
  }
  if (
    lower.includes("quantitative") ||
    lower.includes("data interpretation") ||
    /\bqt\b/.test(lower) ||
    /\bquant\b/.test(lower)
  ) {
    return "qt";
  }
  return null;
}

function detectShiftFromHtml(html: string): CmatShiftKey {
  const text = stripTags(html.slice(0, 20000));
  const timeMatch = text.match(/(?:Test|Exam)\s*Time\s*:\s*([0-9:]+\s*(?:AM|PM)?)/i);
  const timeStr = timeMatch ? timeMatch[1] : text;
  if (/\b0?9:00\b|\b0?9:30\b|\bshift[\s-]*1\b/i.test(timeStr)) return "shift1";
  if (/\b(?:0?3:00|15:00|0?2:30|14:30)\b|\bshift[\s-]*2\b/i.test(timeStr)) return "shift2";
  return "overall";
}

function parseCmatQuestionBlock(blockHtml: string): {
  isAnswered: boolean;
  isCorrect: boolean;
  hasAnswerKeyMarker: boolean;
} {
  const text = stripTags(blockHtml);

  const statusMatch = text.match(
    /Status\s*:\s*([A-Za-z\s]+?)(?=(?:Chosen|Given|Question|Option|$))/i
  );
  const statusStr = statusMatch ? statusMatch[1].toLowerCase().trim() : "";
  const explicitlyNotAnswered =
    statusStr.includes("not answered") || statusStr.includes("not attempted");

  // Support both 1-4 option indices and NTA numeric Option IDs (e.g. 5124561)
  let chosenOption = "";
  const chosenMatch = text.match(/Chosen\s*Option\s*:\s*([A-Za-z0-9]+|--)/i);
  if (chosenMatch && chosenMatch[1] !== "--" && chosenMatch[1] !== "-") {
    chosenOption = chosenMatch[1].trim();
  }

  const isAnswered = !explicitlyNotAnswered && Boolean(chosenOption);

  let hasAnswerKeyMarker = false;
  let correctOption = "";

  // Pattern 1: Digialm .rightAns element
  const rightAnsMatches = [
    ...blockHtml.matchAll(
      /<(?:td|div|span)[^>]*class=["'][^"']*rightAns[^"']*["'][^>]*>([\s\S]*?)<\/(?:td|div|span)>/gi
    ),
  ];
  if (rightAnsMatches.length > 0) {
    hasAnswerKeyMarker = true;
    const rawRightText = stripTags(rightAnsMatches[0][1]);
    const optNumMatch = rawRightText.match(/^([1-4])(?:\s*[\.\):]|\s|$)/);
    if (optNumMatch) {
      correctOption = optNumMatch[1];
    }
  }

  // Pattern 2: Row containing tick / correct icon
  if (!hasAnswerKeyMarker) {
    const tickRowMatch = blockHtml.match(/<tr[^>]*>[\s\S]*?(?:tick|correct)[\s\S]*?<\/tr>/i);
    if (tickRowMatch) {
      hasAnswerKeyMarker = true;
      const rowText = stripTags(tickRowMatch[0]);
      const optNumMatch = rowText.match(/\b([1-4])(?:\s*[\.\):]|\s)/);
      if (optNumMatch) {
        correctOption = optNumMatch[1];
      }
    }
  }

  // Pattern 3: Explicit NTA / Digialm "Correct Answer" or "Correct Option"
  const explicitCorrectMatch = text.match(
    /Correct\s*(?:Answer|Option(?:\s*ID)?)\s*:\s*([A-Za-z0-9]+)(?=\s|$)/i
  );
  if (explicitCorrectMatch) {
    hasAnswerKeyMarker = true;
    if (!correctOption) {
      correctOption = explicitCorrectMatch[1].trim();
    }
  }

  // Map NTA Option IDs (Option 1 ID : X ... Correct Option ID : Y) if chosenOption is 1-4 and correctOption is an ID
  if (hasAnswerKeyMarker && chosenOption && correctOption && chosenOption !== correctOption) {
    for (const idx of ["1", "2", "3", "4"]) {
      const optIdRegex = new RegExp(`Option\\s*${idx}\\s*ID\\s*:\\s*([A-Za-z0-9]+)`, "i");
      const m = text.match(optIdRegex);
      if (m && m[1] === correctOption) {
        correctOption = idx;
        break;
      }
    }
  }

  const isCorrect = Boolean(
    isAnswered && chosenOption && correctOption && chosenOption === correctOption
  );

  return { isAnswered, isCorrect, hasAnswerKeyMarker };
}

function emptyCmatSection(): CmatSectionParseResult {
  return {
    correct: 0,
    wrong: 0,
    unattempted: 0,
    totalQuestions: 0,
    rawScore: 0,
  };
}

export function parseCmatResponseSheetHtml(pageHtml: string):
  | { ok: true; data: ParsedCmatResponse }
  | { ok: false; error: string } {
  if (!pageHtml || typeof pageHtml !== "string" || pageHtml.trim().length < 80) {
    return { ok: false, error: "The CMAT response sheet HTML looks empty or incomplete." };
  }

  const sections: Record<CmatSectionKey, CmatSectionParseResult> = {
    qt: emptyCmatSection(),
    lr: emptyCmatSection(),
    lc: emptyCmatSection(),
    ga: emptyCmatSection(),
    ie: emptyCmatSection(),
  };

  let totalFetched = 0;
  let answeredCount = 0;
  let totalWithAnswerKey = 0;

  // Split by Digialm / NTA section containers if available
  const sectionSplits = pageHtml.split(
    /(?=<div[^>]*class=["'][^"']*(?:section-cntnr|grp-cntnr)[^"']*["'])/i
  );
  const sectionChunks = sectionSplits.filter((chunk) =>
    /class=["'][^"']*(?:section-cntnr|grp-cntnr)[^"']*["']/i.test(chunk.slice(0, 200))
  );

  if (sectionChunks.length > 0) {
    for (const chunk of sectionChunks) {
      const labelMatch = chunk.match(
        /<div[^>]*class=["'][^"']*section-lbl[^"']*["'][^>]*>([\s\S]*?)<\/div>/i
      );
      const headerSlice = labelMatch
        ? labelMatch[1]
        : chunk.split(/class=["'][^"']*question-pnl/i)[0] || "";
      const secKey = classifyCmatSectionLabel(stripTags(headerSlice)) || "qt";

      const qBlocks = chunk
        .split(
          /(?=<div[^>]*class=["'][^"']*question-pnl[^"']*["']|<table[^>]*class=["'][^"']*(?:questionRowTbl|questionPnlTbl)[^"']*["'])/i
        )
        .filter((b) => /question-pnl|questionRowTbl|questionPnlTbl/i.test(b.slice(0, 200)));

      for (const qBlock of qBlocks) {
        totalFetched++;
        sections[secKey].totalQuestions++;

        const parsed = parseCmatQuestionBlock(qBlock);
        if (parsed.hasAnswerKeyMarker) totalWithAnswerKey++;

        if (parsed.isAnswered) {
          answeredCount++;
          if (parsed.isCorrect) sections[secKey].correct++;
          else sections[secKey].wrong++;
        } else {
          sections[secKey].unattempted++;
        }
      }
    }
  }

  // Fallback if section-cntnr wrappers weren't present
  if (totalFetched === 0) {
    const qBlocks = pageHtml
      .split(
        /(?=<div[^>]*class=["'][^"']*question-pnl[^"']*["']|<table[^>]*class=["'][^"']*(?:questionRowTbl|questionPnlTbl)[^"']*["'])/i
      )
      .filter((b) =>
        /question-pnl|questionRowTbl|questionPnlTbl|Question\s*ID/i.test(b.slice(0, 400))
      );

    if (qBlocks.length === 0) {
      return {
        ok: false,
        error:
          "We couldn't find CMAT question data in this page. Try 'Paste HTML source' below or enter your section marks manually.",
      };
    }

    qBlocks.forEach((qBlock, idx) => {
      // Standard 100-question order: 20 QT, 20 LR, 20 LC, 20 GA, 20 IE
      const sectionIndex = Math.min(4, Math.floor(idx / 20));
      const secKey = CMAT_SECTION_ORDER[sectionIndex];

      totalFetched++;
      sections[secKey].totalQuestions++;

      const parsed = parseCmatQuestionBlock(qBlock);
      if (parsed.hasAnswerKeyMarker) totalWithAnswerKey++;

      if (parsed.isAnswered) {
        answeredCount++;
        if (parsed.isCorrect) sections[secKey].correct++;
        else sections[secKey].wrong++;
      } else {
        sections[secKey].unattempted++;
      }
    });
  }

  if (totalFetched === 0) {
    return { ok: false, error: "No questions were found in this CMAT response sheet." };
  }

  if (totalWithAnswerKey === 0) {
    return {
      ok: false,
      error:
        "This response sheet doesn't include the official NTA answer key yet, so correct/wrong answers cannot be auto-checked. You can enter your marks manually below.",
    };
  }

  for (const key of CMAT_SECTION_ORDER) {
    const s = sections[key];
    s.rawScore = s.correct * 4 - s.wrong * 1;
  }

  const totalRawScore = CMAT_SECTION_ORDER.reduce(
    (sum, key) => sum + sections[key].rawScore,
    0
  );

  return {
    ok: true,
    data: {
      detectedShift: detectShiftFromHtml(pageHtml),
      totalFetched,
      answeredCount,
      sections,
      totalRawScore,
    },
  };
}
