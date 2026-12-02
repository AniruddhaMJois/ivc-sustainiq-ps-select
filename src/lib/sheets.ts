import {
  DOMAINS,
  DomainKey,
  PROBLEM_STATEMENTS,
  StaticProblemStatement,
} from "@/data/problemStatements";

export interface LiveProblemStatement {
  psCode: string;
  domainKey: DomainKey;
  domainName: string;
  heading: string;
  summary: string;
  isSoftwareBased: boolean;
  maxSlots: number;
  slotsTaken: number;
  slotsRemaining: number;
  isFull: boolean;
}

export interface SheetSnapshot {
  connected: boolean;
  updatedAt: string;
  items: LiveProblemStatement[];
  warning?: string;
}

export interface SelectionReceipt {
  teamName: string;
  psCode: string;
  domain: string;
  heading: string;
  assignedSlot: number;
  timestamp: string;
}

interface AppsScriptRow {
  psCode: string;
  domain: string;
  heading: string;
  maxSlots: number;
  slotsTaken: number;
  slotsRemaining: number;
  isFull: boolean;
}

interface AppsScriptGetResponse {
  ok: boolean;
  updatedAt?: string;
  items?: AppsScriptRow[];
  error?: string;
  code?: string;
}

interface AppsScriptPostResponse extends AppsScriptGetResponse {
  selection?: SelectionReceipt;
}

const STATIC_BY_CODE = new Map<string, StaticProblemStatement>(
  PROBLEM_STATEMENTS.map((item) => [item.psCode.toLowerCase(), item])
);

function inferDomainKey(psCode: string, domainName: string): DomainKey {
  const prefix = psCode.trim().toLowerCase();
  if (prefix.startsWith("ai")) return "AI";
  if (prefix.startsWith("iot")) return "IoT";
  if (prefix.startsWith("ce")) return "CE";
  if (prefix.startsWith("si")) return "SI";

  const matched = DOMAINS.find(
    (d) => d.name.toLowerCase() === domainName.trim().toLowerCase()
  );
  return matched ? matched.key : "AI";
}

function mergeSheetRows(rows: AppsScriptRow[]): LiveProblemStatement[] {
  return rows.map((row) => {
    const staticMeta = STATIC_BY_CODE.get(row.psCode.trim().toLowerCase());
    const domainKey = staticMeta?.domainKey ?? inferDomainKey(row.psCode, row.domain);
    const maxSlots = Number.isFinite(row.maxSlots) && row.maxSlots > 0 ? row.maxSlots : 2;
    const slotsTaken = Math.max(0, Math.min(maxSlots, Number(row.slotsTaken) || 0));
    const slotsRemaining = Math.max(0, maxSlots - slotsTaken);

    return {
      psCode: row.psCode,
      domainKey,
      domainName: row.domain || staticMeta?.domainName || "",
      heading: row.heading || staticMeta?.heading || row.psCode,
      summary: staticMeta?.summary ?? "",
      isSoftwareBased: Boolean(staticMeta?.isSoftwareBased),
      maxSlots,
      slotsTaken,
      slotsRemaining,
      isFull: slotsRemaining === 0,
    };
  });
}

function buildUnconfiguredSnapshot(warning: string): SheetSnapshot {
  return {
    connected: false,
    updatedAt: new Date().toISOString(),
    warning,
    items: PROBLEM_STATEMENTS.map((item) => ({
      psCode: item.psCode,
      domainKey: item.domainKey,
      domainName: item.domainName,
      heading: item.heading,
      summary: item.summary,
      isSoftwareBased: Boolean(item.isSoftwareBased),
      maxSlots: 2,
      slotsTaken: 0,
      slotsRemaining: 2,
      isFull: false,
    })),
  };
}

// Short in-memory micro-cache (2s) so rapid client polling stays within Apps Script quotas
// while always invalidating immediately on writes or manual refreshes.
let cachedSnapshot: { data: SheetSnapshot; expiresAt: number } | null = null;
const CACHE_TTL_MS = 2000;

export function invalidateSheetCache() {
  cachedSnapshot = null;
}

export async function fetchLiveProblemStatements(
  forceFresh = false
): Promise<SheetSnapshot> {
  const scriptUrl = process.env.APPS_SCRIPT_URL?.trim();
  if (!scriptUrl) {
    return buildUnconfiguredSnapshot(
      "APPS_SCRIPT_URL is not configured yet. Showing booklet preview until Google Sheets is connected."
    );
  }

  const now = Date.now();
  if (!forceFresh && cachedSnapshot && cachedSnapshot.expiresAt > now) {
    return cachedSnapshot.data;
  }

  const res = await fetch(scriptUrl, {
    method: "GET",
    cache: "no-store",
    redirect: "follow",
    headers: {
      Accept: "application/json",
    },
  });

  if (!res.ok) {
    throw new Error(`Google Apps Script returned HTTP ${res.status}`);
  }

  const payload = (await res.json()) as AppsScriptGetResponse;
  if (!payload.ok || !Array.isArray(payload.items)) {
    throw new Error(payload.error || "Failed to read ProblemStatements from Google Sheets.");
  }

  const snapshot: SheetSnapshot = {
    connected: true,
    updatedAt: payload.updatedAt || new Date().toISOString(),
    items: mergeSheetRows(payload.items),
  };

  cachedSnapshot = {
    data: snapshot,
    expiresAt: Date.now() + CACHE_TTL_MS,
  };

  return snapshot;
}

export async function submitSelectionToSheet(params: {
  teamName: string;
  psCode: string;
}): Promise<
  | {
      ok: true;
      selection: SelectionReceipt;
      snapshot: SheetSnapshot;
    }
  | {
      ok: false;
      status: number;
      code: string;
      error: string;
    }
> {
  const scriptUrl = process.env.APPS_SCRIPT_URL?.trim();
  if (!scriptUrl) {
    return {
      ok: false,
      status: 503,
      code: "NOT_CONFIGURED",
      error:
        "Google Apps Script URL (APPS_SCRIPT_URL) is not configured yet. Please set it in .env.local or Vercel Environment Variables.",
    };
  }

  const res = await fetch(scriptUrl, {
    method: "POST",
    cache: "no-store",
    redirect: "follow",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      teamName: params.teamName,
      psCode: params.psCode,
    }),
  });

  if (!res.ok) {
    return {
      ok: false,
      status: 502,
      code: "UPSTREAM_HTTP_ERROR",
      error: `Google Apps Script returned HTTP ${res.status}.`,
    };
  }

  const payload = (await res.json()) as AppsScriptPostResponse;
  invalidateSheetCache();

  if (!payload.ok || !payload.selection) {
    const conflictCodes = new Set(["TEAM_ALREADY_SELECTED", "PS_FULL"]);
    const status = conflictCodes.has(payload.code || "") ? 409 : 400;
    return {
      ok: false,
      status,
      code: payload.code || "SUBMISSION_REJECTED",
      error: payload.error || "Unable to record selection in Google Sheets.",
    };
  }

  const snapshot: SheetSnapshot = {
    connected: true,
    updatedAt: payload.updatedAt || new Date().toISOString(),
    items: Array.isArray(payload.items)
      ? mergeSheetRows(payload.items)
      : (await fetchLiveProblemStatements(true)).items,
  };

  cachedSnapshot = {
    data: snapshot,
    expiresAt: Date.now() + CACHE_TTL_MS,
  };

  return {
    ok: true,
    selection: payload.selection,
    snapshot,
  };
}
