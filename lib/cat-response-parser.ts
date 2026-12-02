export type SectionKey = "varc" | "dilr" | "qa";
export type SlotKey = "slot1" | "slot2" | "slot3" | "general";

export interface SectionParseResult {
  correctMcq: number;
  wrongMcq: number;
  correctTita: number;
  wrongTita: number;
  unattempted: number;
  totalQuestions: number;
  rawScore: number;
}

export interface ParsedCatResponse {
  detectedSlot: SlotKey;
  totalFetched: number;
  answeredCount: number;
  sections: Record<SectionKey, SectionParseResult>;
  totalRawScore: number;
}

export function validateCatResponseUrl(rawUrl: string): { valid: boolean; normalizedUrl?: string; error?: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: "Please paste your CAT response sheet URL first." };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error: "That doesn't look like a valid URL. Make sure it starts with https:// and comes from digialm.com or iimcat.ac.in.",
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
    host === "digialm.com" ||
    host.endsWith(".digialm.com") ||
    host === "iimcat.ac.in" ||
    host.endsWith(".iimcat.ac.in");

  if (!isOfficialHost) {
    return {
      valid: false,
      error: "Only official CAT response sheet links from digialm.com or iimcat.ac.in are supported.",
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

function classifySectionLabel(labelText: string): SectionKey | null {
  const lower = labelText.toLowerCase();
  if (
    lower.includes("verbal") ||
    lower.includes("reading comprehension") ||
    /\bvarc\b/.test(lower)
  ) {
    return "varc";
  }
  if (
    lower.includes("data interpretation") ||
    lower.includes("logical reasoning") ||
    /\bdilr\b/.test(lower)
  ) {
    return "dilr";
  }
  if (
    lower.includes("quantitative") ||
    /\bqa\b/.test(lower) ||
    /\bquant\b/.test(lower)
  ) {
    return "qa";
  }
  return null;
}

function detectSlotFromHtml(html: string): SlotKey {
  const text = stripTags(html.slice(0, 20000));
  const timeMatch = text.match(/Test\s*Time\s*:\s*([0-9:]+\s*(?:AM|PM)?)/i);
  const timeStr = timeMatch ? timeMatch[1] : text;
  if (/\b0?8:30\b/.test(timeStr)) return "slot1";
  if (/\b12:30\b/.test(timeStr)) return "slot2";
  if (/\b(?:0?4:30|16:30)\b/.test(timeStr)) return "slot3";
  return "general";
}

function normalizeTitaAnswer(val: string): string {
  const cleaned = val.trim().toLowerCase();
  if (!cleaned || cleaned === "--" || cleaned === "-") return "";
  if (/^-?\d+(?:\.\d+)?$/.test(cleaned)) {
    return String(Number(cleaned));
  }
  return cleaned;
}

function parseQuestionBlock(blockHtml: string): {
  isTita: boolean;
  isAnswered: boolean;
  isCorrect: boolean;
  hasAnswerKeyMarker: boolean;
} {
  const text = stripTags(blockHtml);

  // Determine Question Type (MCQ vs TITA / SA)
  const typeMatch = text.match(/Question\s*Type\s*:\s*([A-Za-z0-9_-]+)/i);
  const qType = typeMatch ? typeMatch[1].toUpperCase() : "";
  const hasGivenAnswerLabel = /Given\s*Answer\s*:/i.test(text);
  const hasChosenOptionLabel = /Chosen\s*Option\s*:/i.test(text);

  const isTita =
    qType === "SA" ||
    qType === "TITA" ||
    qType === "NAT" ||
    /non-mcq/i.test(text) ||
    (hasGivenAnswerLabel && !hasChosenOptionLabel);

  // Extract Status
  const statusMatch = text.match(/Status\s*:\s*([A-Za-z\s]+?)(?=(?:Chosen|Given|Question|Option|$))/i);
  const statusStr = statusMatch ? statusMatch[1].toLowerCase().trim() : "";
  const explicitlyNotAnswered =
    statusStr.includes("not answered") || statusStr.includes("not attempted");

  // Extract Student Response
  let chosenOption = "";
  const chosenMatch = text.match(/Chosen\s*Option\s*:\s*([1-4]|--)/i);
  if (chosenMatch && chosenMatch[1] !== "--") {
    chosenOption = chosenMatch[1];
  }

  let givenAnswer = "";
  const givenMatch = text.match(/Given\s*Answer\s*:\s*([^\n\r]+?)(?=(?:Question|Status|Correct|Right|$))/i);
  if (givenMatch) {
    const candidate = givenMatch[1].trim();
    if (candidate && candidate !== "--" && candidate !== "-") {
      givenAnswer = candidate;
    }
  }

  const isAnswered = isTita
    ? !explicitlyNotAnswered && Boolean(givenAnswer || (statusStr.includes("answered") && chosenOption))
    : !explicitlyNotAnswered && Boolean(chosenOption);

  // Extract Official Correct Answer
  let hasAnswerKeyMarker = false;
  let correctMcqOption = "";
  let correctTitaAnswer = "";

  // Pattern 1: .rightAns element in Digialm HTML
  const rightAnsMatches = [
    ...blockHtml.matchAll(/<(?:td|div|span)[^>]*class=["'][^"']*rightAns[^"']*["'][^>]*>([\s\S]*?)<\/(?:td|div|span)>/gi),
  ];
  if (rightAnsMatches.length > 0) {
    hasAnswerKeyMarker = true;
    const rawRightText = stripTags(rightAnsMatches[0][1]);
    const optNumMatch = rawRightText.match(/^([1-4])(?:\s*[\.\):]|\s|$)/);
    if (optNumMatch) {
      correctMcqOption = optNumMatch[1];
    }
    if (isTita) {
      correctTitaAnswer = rawRightText.replace(/^Correct\s*Answer\s*:\s*/i, "").trim();
    }
  }

  // Pattern 2: Row containing tick.png / correct icon
  if (!hasAnswerKeyMarker) {
    const tickRowMatch = blockHtml.match(/<tr[^>]*>[\s\S]*?(?:tick|correct)[\s\S]*?<\/tr>/i);
    if (tickRowMatch) {
      hasAnswerKeyMarker = true;
      const rowText = stripTags(tickRowMatch[0]);
      const optNumMatch = rowText.match(/\b([1-4])(?:\s*[\.\):]|\s)/);
      if (optNumMatch) {
        correctMcqOption = optNumMatch[1];
      }
    }
  }

  // Pattern 3: Explicit "Correct Answer : ..." or "Correct Option : ..."
  const explicitCorrectMatch = text.match(/Correct\s*(?:Answer|Option)\s*:\s*([^\n\r]+?)(?=(?:Chosen|Given|Status|Question|$))/i);
  if (explicitCorrectMatch) {
    hasAnswerKeyMarker = true;
    const val = explicitCorrectMatch[1].trim();
    if (!correctMcqOption && /^[1-4]\b/.test(val)) {
      correctMcqOption = val.match(/^([1-4])/)?.[1] || "";
    }
    if (isTita && !correctTitaAnswer) {
      correctTitaAnswer = val;
    }
  }

  let isCorrect = false;
  if (isAnswered) {
    if (isTita) {
      const studentNorm = normalizeTitaAnswer(givenAnswer || chosenOption);
      const keyNorm = normalizeTitaAnswer(correctTitaAnswer || correctMcqOption);
      isCorrect = Boolean(studentNorm && keyNorm && studentNorm === keyNorm);
    } else {
      isCorrect = Boolean(chosenOption && correctMcqOption && chosenOption === correctMcqOption);
    }
  }

  return { isTita, isAnswered, isCorrect, hasAnswerKeyMarker };
}

function emptySection(): SectionParseResult {
  return {
    correctMcq: 0,
    wrongMcq: 0,
    correctTita: 0,
    wrongTita: 0,
    unattempted: 0,
    totalQuestions: 0,
    rawScore: 0,
  };
}

export function parseCatResponseSheetHtml(pageHtml: string): {
  ok: true;
  data: ParsedCatResponse;
} | {
  ok: false;
  error: string;
} {
  if (!pageHtml || typeof pageHtml !== "string" || pageHtml.trim().length < 80) {
    return { ok: false, error: "The response sheet HTML looks empty or incomplete." };
  }

  const sections: Record<SectionKey, SectionParseResult> = {
    varc: emptySection(),
    dilr: emptySection(),
    qa: emptySection(),
  };

  let totalFetched = 0;
  let answeredCount = 0;
  let totalWithAnswerKey = 0;

  // Split by Digialm section containers if available
  const sectionSplits = pageHtml.split(/(?=<div[^>]*class=["'][^"']*(?:section-cntnr|grp-cntnr)[^"']*["'])/i);
  const sectionChunks = sectionSplits.filter((chunk) =>
    /class=["'][^"']*(?:section-cntnr|grp-cntnr)[^"']*["']/i.test(chunk.slice(0, 200))
  );

  if (sectionChunks.length > 0) {
    for (const chunk of sectionChunks) {
      // Extract only the section label/header text before the first question panel
      const labelMatch = chunk.match(/<div[^>]*class=["'][^"']*section-lbl[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
      const headerSlice = labelMatch ? labelMatch[1] : chunk.split(/class=["'][^"']*question-pnl/i)[0] || "";
      const secKey = classifySectionLabel(stripTags(headerSlice)) || "varc";

      const qBlocks = chunk
        .split(/(?=<div[^>]*class=["'][^"']*question-pnl[^"']*["']|<table[^>]*class=["'][^"']*(?:questionRowTbl|questionPnlTbl)[^"']*["'])/i)
        .filter((b) =>
          /question-pnl|questionRowTbl|questionPnlTbl/i.test(b.slice(0, 200))
        );

      for (const qBlock of qBlocks) {
        totalFetched++;
        sections[secKey].totalQuestions++;

        const parsed = parseQuestionBlock(qBlock);
        if (parsed.hasAnswerKeyMarker) totalWithAnswerKey++;

        if (parsed.isAnswered) {
          answeredCount++;
          if (parsed.isTita) {
            if (parsed.isCorrect) sections[secKey].correctTita++;
            else sections[secKey].wrongTita++;
          } else {
            if (parsed.isCorrect) sections[secKey].correctMcq++;
            else sections[secKey].wrongMcq++;
          }
        } else {
          sections[secKey].unattempted++;
        }
      }
    }
  }

  // Fallback if .section-cntnr wrappers weren't present: scan question panels globally
  if (totalFetched === 0) {
    const qBlocks = pageHtml
      .split(/(?=<div[^>]*class=["'][^"']*question-pnl[^"']*["']|<table[^>]*class=["'][^"']*(?:questionRowTbl|questionPnlTbl)[^"']*["'])/i)
      .filter((b) =>
        /question-pnl|questionRowTbl|questionPnlTbl|Question\s*ID/i.test(b.slice(0, 400))
      );

    if (qBlocks.length === 0) {
      return {
        ok: false,
        error:
          "We couldn't find CAT question data in this page. If your browser didn't load the full sheet, try the 'Paste HTML source' option below or enter your marks manually.",
      };
    }

    qBlocks.forEach((qBlock, idx) => {
      // Standard 66-question order fallback: 24 VARC, 20 DILR, 22 QA
      let secKey: SectionKey = "varc";
      if (idx >= 24 && idx < 44) secKey = "dilr";
      else if (idx >= 44) secKey = "qa";

      totalFetched++;
      sections[secKey].totalQuestions++;

      const parsed = parseQuestionBlock(qBlock);
      if (parsed.hasAnswerKeyMarker) totalWithAnswerKey++;

      if (parsed.isAnswered) {
        answeredCount++;
        if (parsed.isTita) {
          if (parsed.isCorrect) sections[secKey].correctTita++;
          else sections[secKey].wrongTita++;
        } else {
          if (parsed.isCorrect) sections[secKey].correctMcq++;
          else sections[secKey].wrongMcq++;
        }
      } else {
        sections[secKey].unattempted++;
      }
    });
  }

  if (totalFetched === 0) {
    return {
      ok: false,
      error: "No questions were found in this response sheet.",
    };
  }

  if (totalWithAnswerKey === 0) {
    return {
      ok: false,
      error:
        "This response sheet doesn't include the official answer key yet, so correct/wrong answers can't be auto-checked. You can enter your marks manually below.",
    };
  }

  for (const key of ["varc", "dilr", "qa"] as SectionKey[]) {
    const s = sections[key];
    s.rawScore = s.correctMcq * 3 - s.wrongMcq * 1 + s.correctTita * 3;
  }

  const totalRawScore =
    sections.varc.rawScore + sections.dilr.rawScore + sections.qa.rawScore;

  return {
    ok: true,
    data: {
      detectedSlot: detectSlotFromHtml(pageHtml),
      totalFetched,
      answeredCount,
      sections,
      totalRawScore,
    },
  };
}
