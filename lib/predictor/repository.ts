import seedColleges from "@/data/predictor-colleges.seed.json";
import {
  CollegeRecord,
  CollegeType,
  ENTRANCE_EXAMS,
  EntranceExam,
  ProgramType,
} from "./types";

const CUSTOM_COLLEGES_STORAGE_KEY = "cwm_predictor_colleges_v1";

/**
 * Pluggable repository interface so the seed/localStorage backend
 * can be swapped for Firebase Firestore, Supabase, or a REST API
 * without changing any wizard, matching, or admin UI code.
 */
export interface CollegeRepository {
  readonly providerName: string;
  getAll(): Promise<CollegeRecord[]>;
  saveAll(colleges: CollegeRecord[]): Promise<void>;
  upsert(college: CollegeRecord): Promise<CollegeRecord[]>;
  remove(id: string): Promise<CollegeRecord[]>;
  importCsv(csvText: string, mode: "append" | "replace"): Promise<{
    colleges: CollegeRecord[];
    importedCount: number;
    errors: string[];
  }>;
  exportCsv(colleges?: CollegeRecord[]): Promise<string>;
  resetToSeed(): Promise<CollegeRecord[]>;
}

export function getSeedColleges(): CollegeRecord[] {
  return (seedColleges as CollegeRecord[]).map((c) => ({
    ...c,
    isSampleData: c.isSampleData ?? true,
  }));
}

/**
 * Normalize & validate a single CollegeRecord object (from JSON or CSV).
 */
export function normalizeCollegeRecord(raw: Partial<CollegeRecord>): CollegeRecord {
  const name = String(raw.name || "").trim();
  const id =
    String(raw.id || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/(^-|-$)/g, "") ||
    `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`;

  const validTypes: CollegeType[] = ["Government", "Private", "Deemed"];
  const type: CollegeType = validTypes.includes(raw.type as CollegeType)
    ? (raw.type as CollegeType)
    : "Private";

  const programs: ProgramType[] = Array.isArray(raw.programs) && raw.programs.length
    ? raw.programs.filter((p): p is ProgramType => p === "MBA" || p === "PGDM")
    : ["MBA"];

  const acceptedExams: EntranceExam[] = Array.isArray(raw.acceptedExams)
    ? raw.acceptedExams.filter((e): e is EntranceExam =>
        ENTRANCE_EXAMS.includes(e as EntranceExam)
      )
    : [];

  const examCutoffs: Partial<Record<EntranceExam, number>> = {};
  if (raw.examCutoffs && typeof raw.examCutoffs === "object") {
    for (const exam of acceptedExams) {
      const val = Number(raw.examCutoffs[exam]);
      if (!Number.isNaN(val) && val >= 0 && val <= 100) {
        examCutoffs[exam] = val;
      }
    }
  }

  return {
    id,
    name: name || "Unnamed B-School",
    city: String(raw.city || "Mumbai").trim(),
    state: String(raw.state || "Maharashtra").trim(),
    type,
    programs: programs.length ? programs : ["MBA"],
    specializations: Array.isArray(raw.specializations)
      ? raw.specializations.map((s) => String(s).trim()).filter(Boolean)
      : ["General Management"],
    acceptedExams,
    examCutoffs,
    minTenth: clampNum(raw.minTenth, 0, 100, 50),
    minTwelfth: clampNum(raw.minTwelfth, 0, 100, 50),
    minGraduation: clampNum(raw.minGraduation, 0, 100, 50),
    workExRequired: clampNum(raw.workExRequired, 0, 15, 0),
    avgPlacementLPA: clampNum(raw.avgPlacementLPA, 1, 150, 8),
    medianPlacementLPA: clampNum(raw.medianPlacementLPA, 1, 150, 7.5),
    highestPlacementLPA: clampNum(raw.highestPlacementLPA, 1, 300, 16),
    totalFees: clampNum(raw.totalFees, 0, 10000000, 1000000),
    website: String(raw.website || "https://www.careerwithmohit.online").trim(),
    isSampleData: raw.isSampleData ?? true,
  };
}

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

/** RFC-4180 aware CSV line parser */
function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(cell.trim());
        cell = "";
      } else if (ch === "\r" && next === "\n") {
        row.push(cell.trim());
        rows.push(row);
        row = [];
        cell = "";
        i++;
      } else if (ch === "\n" || ch === "\r") {
        row.push(cell.trim());
        rows.push(row);
        row = [];
        cell = "";
      } else {
        cell += ch;
      }
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.length > 0));
}

function escapeCsvCell(value: string | number): string {
  const s = String(value ?? "");
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export const CSV_TEMPLATE_HEADER = [
  "id",
  "name",
  "city",
  "state",
  "type",
  "programs",
  "specializations",
  "acceptedExams",
  "examCutoffs",
  "minTenth",
  "minTwelfth",
  "minGraduation",
  "workExRequired",
  "avgPlacementLPA",
  "medianPlacementLPA",
  "highestPlacementLPA",
  "totalFees",
  "website",
];

export function parseCollegesCsv(csvText: string): {
  colleges: CollegeRecord[];
  errors: string[];
} {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    return {
      colleges: [],
      errors: ["CSV must contain a header row and at least one college row."],
    };
  }

  const headers = rows[0].map((h) => h.trim());
  const indexOf = (col: string) =>
    headers.findIndex((h) => h.toLowerCase() === col.toLowerCase());

  const requiredCols = ["name", "city", "state"];
  const missing = requiredCols.filter((c) => indexOf(c) === -1);
  if (missing.length > 0) {
    return {
      colleges: [],
      errors: [`Missing required CSV columns: ${missing.join(", ")}`],
    };
  }

  const colleges: CollegeRecord[] = [];
  const errors: string[] = [];

  for (let r = 1; r < rows.length; r++) {
    const line = rows[r];
    const get = (col: string) => {
      const idx = indexOf(col);
      return idx >= 0 ? line[idx] ?? "" : "";
    };

    try {
      const name = get("name");
      if (!name) {
        errors.push(`Row ${r + 1}: College name is empty.`);
        continue;
      }

      const programsRaw = get("programs") || "MBA";
      const programs = programsRaw
        .split(/[|;,]/)
        .map((p) => p.trim().toUpperCase())
        .filter((p): p is ProgramType => p === "MBA" || p === "PGDM");

      const specializations = (get("specializations") || "General Management")
        .split(/[|;]/)
        .map((s) => s.trim())
        .filter(Boolean);

      const acceptedExams = (get("acceptedExams") || "CAT")
        .split(/[|;,]/)
        .map((e) => e.trim())
        .filter((e): e is EntranceExam =>
          ENTRANCE_EXAMS.includes(e as EntranceExam)
        );

      const examCutoffs: Partial<Record<EntranceExam, number>> = {};
      const cutoffsRaw = get("examCutoffs");
      if (cutoffsRaw.startsWith("{")) {
        const parsed = JSON.parse(cutoffsRaw) as Record<string, number>;
        for (const [k, v] of Object.entries(parsed)) {
          if (ENTRANCE_EXAMS.includes(k as EntranceExam)) {
            examCutoffs[k as EntranceExam] = Number(v);
          }
        }
      } else if (cutoffsRaw) {
        // Supports "CAT:90|XAT:88" or "CAT=90;XAT=88"
        for (const pair of cutoffsRaw.split(/[|;]/)) {
          const [examPart, pctPart] = pair.split(/[:=]/).map((s) => s.trim());
          if (
            examPart &&
            pctPart &&
            ENTRANCE_EXAMS.includes(examPart as EntranceExam)
          ) {
            const pct = Number(pctPart);
            if (!Number.isNaN(pct)) {
              examCutoffs[examPart as EntranceExam] = pct;
            }
          }
        }
      }

      for (const exam of acceptedExams) {
        if (examCutoffs[exam] === undefined) {
          examCutoffs[exam] = 75;
        }
      }

      const record = normalizeCollegeRecord({
        id: get("id"),
        name,
        city: get("city"),
        state: get("state"),
        type: (get("type") as CollegeType) || "Private",
        programs: programs.length ? programs : ["MBA"],
        specializations,
        acceptedExams: acceptedExams.length ? acceptedExams : ["CAT"],
        examCutoffs,
        minTenth: Number(get("minTenth") || 50),
        minTwelfth: Number(get("minTwelfth") || 50),
        minGraduation: Number(get("minGraduation") || 50),
        workExRequired: Number(get("workExRequired") || 0),
        avgPlacementLPA: Number(get("avgPlacementLPA") || 8),
        medianPlacementLPA: Number(get("medianPlacementLPA") || 7.5),
        highestPlacementLPA: Number(get("highestPlacementLPA") || 16),
        totalFees: Number(get("totalFees") || 1000000),
        website: get("website") || "https://www.careerwithmohit.online",
        isSampleData: false,
      });

      colleges.push(record);
    } catch (err) {
      errors.push(
        `Row ${r + 1}: ${err instanceof Error ? err.message : "Invalid row"}`
      );
    }
  }

  return { colleges, errors };
}

export function serializeCollegesCsv(colleges: CollegeRecord[]): string {
  const lines = [CSV_TEMPLATE_HEADER.join(",")];
  for (const c of colleges) {
    const cutoffPairs = Object.entries(c.examCutoffs)
      .map(([k, v]) => `${k}:${v}`)
      .join("|");
    const row = [
      c.id,
      c.name,
      c.city,
      c.state,
      c.type,
      c.programs.join("|"),
      c.specializations.join("|"),
      c.acceptedExams.join("|"),
      cutoffPairs,
      c.minTenth,
      c.minTwelfth,
      c.minGraduation,
      c.workExRequired,
      c.avgPlacementLPA,
      c.medianPlacementLPA,
      c.highestPlacementLPA,
      c.totalFees,
      c.website,
    ].map(escapeCsvCell);
    lines.push(row.join(","));
  }
  return lines.join("\n");
}

/**
 * Default local repository backed by bundled seed JSON + localStorage overrides.
 * Replace or wrap with FirebaseRepository / SupabaseRepository / RestApiRepository later.
 */
export class LocalSeedRepository implements CollegeRepository {
  readonly providerName = "LocalSeedRepository (JSON Seed + localStorage)";

  async getAll(): Promise<CollegeRecord[]> {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem(CUSTOM_COLLEGES_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed.map(normalizeCollegeRecord);
          }
        }
      } catch {
        // Fallback cleanly to bundled seed data
      }
    }
    return getSeedColleges();
  }

  async saveAll(colleges: CollegeRecord[]): Promise<void> {
    if (typeof window !== "undefined") {
      localStorage.setItem(
        CUSTOM_COLLEGES_STORAGE_KEY,
        JSON.stringify(colleges.map(normalizeCollegeRecord))
      );
    }
  }

  async upsert(college: CollegeRecord): Promise<CollegeRecord[]> {
    const all = await this.getAll();
    const normalized = normalizeCollegeRecord(college);
    const idx = all.findIndex((c) => c.id === normalized.id);
    const updated =
      idx >= 0
        ? all.map((c, i) => (i === idx ? normalized : c))
        : [normalized, ...all];
    await this.saveAll(updated);
    return updated;
  }

  async remove(id: string): Promise<CollegeRecord[]> {
    const all = await this.getAll();
    const updated = all.filter((c) => c.id !== id);
    await this.saveAll(updated);
    return updated;
  }

  async importCsv(csvText: string, mode: "append" | "replace") {
    const { colleges: parsed, errors } = parseCollegesCsv(csvText);
    if (parsed.length === 0) {
      return {
        colleges: await this.getAll(),
        importedCount: 0,
        errors,
      };
    }

    let finalList: CollegeRecord[];
    if (mode === "replace") {
      finalList = parsed;
    } else {
      const existing = await this.getAll();
      const map = new Map<string, CollegeRecord>();
      for (const c of existing) map.set(c.id, c);
      for (const c of parsed) map.set(c.id, c);
      finalList = Array.from(map.values());
    }

    await this.saveAll(finalList);
    return {
      colleges: finalList,
      importedCount: parsed.length,
      errors,
    };
  }

  async exportCsv(colleges?: CollegeRecord[]): Promise<string> {
    const data = colleges ?? (await this.getAll());
    return serializeCollegesCsv(data);
  }

  async resetToSeed(): Promise<CollegeRecord[]> {
    if (typeof window !== "undefined") {
      localStorage.removeItem(CUSTOM_COLLEGES_STORAGE_KEY);
    }
    return getSeedColleges();
  }
}

let activeRepository: CollegeRepository = new LocalSeedRepository();

export function getCollegeRepository(): CollegeRepository {
  return activeRepository;
}

/**
 * Hook for swapping in Firebase / Supabase / REST API implementations at startup.
 */
export function setCollegeRepository(repo: CollegeRepository): void {
  activeRepository = repo;
}
