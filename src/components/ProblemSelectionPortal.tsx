"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { DOMAINS, DomainKey, HACKATHON_INFO } from "@/data/problemStatements";
import type {
  LiveProblemStatement,
  SelectionReceipt,
  SheetSnapshot,
} from "@/lib/sheets";
import { ConfirmSelectionModal } from "./ConfirmSelectionModal";

const POLL_INTERVAL_MS = 4000;
const RECEIPT_STORAGE_KEY = "sustainiq_2026_selection_receipt";
const RECEIPT_CHANGE_EVENT = "sustainiq-receipt-change";

function subscribeReceipt(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(RECEIPT_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(RECEIPT_CHANGE_EVENT, callback);
  };
}

function getReceiptSnapshot(): string | null {
  try {
    return window.sessionStorage.getItem(RECEIPT_STORAGE_KEY);
  } catch {
    return null;
  }
}

function getReceiptServerSnapshot(): string | null {
  return null;
}

function writeStoredReceipt(receipt: SelectionReceipt | null) {
  try {
    if (receipt) {
      window.sessionStorage.setItem(
        RECEIPT_STORAGE_KEY,
        JSON.stringify(receipt)
      );
    } else {
      window.sessionStorage.removeItem(RECEIPT_STORAGE_KEY);
    }
    window.dispatchEvent(new Event(RECEIPT_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function ProblemSelectionPortal() {
  const [items, setItems] = useState<LiveProblemStatement[]>([]);
  const [connected, setConnected] = useState<boolean>(false);
  const [warning, setWarning] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Primary form state (2 fields only: Team Name + Selected PS)
  const [teamName, setTeamName] = useState<string>("");
  const [selectedPsCode, setSelectedPsCode] = useState<string | null>(null);

  // Filters & card UI state
  const [activeDomain, setActiveDomain] = useState<"ALL" | DomainKey>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);
  const [expandedCodes, setExpandedCodes] = useState<Record<string, boolean>>({});

  // Submission & confirmation modal state
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const rawReceipt = useSyncExternalStore(
    subscribeReceipt,
    getReceiptSnapshot,
    getReceiptServerSnapshot
  );

  const receipt = useMemo<SelectionReceipt | null>(() => {
    if (!rawReceipt) return null;
    try {
      const parsed = JSON.parse(rawReceipt) as SelectionReceipt;
      return parsed && parsed.psCode && parsed.teamName ? parsed : null;
    } catch {
      return null;
    }
  }, [rawReceipt]);

  const selectedPs = useMemo(
    () =>
      selectedPsCode
        ? items.find((i) => i.psCode === selectedPsCode) ?? null
        : null,
    [items, selectedPsCode]
  );

  const fetchSnapshot = useCallback(async (fresh: boolean) => {
    try {
      const url = fresh ? "/api/ps?fresh=1" : "/api/ps";
      const res = await fetch(url, { cache: "no-store" });
      const data = (await res.json()) as SheetSnapshot & { error?: string };

      if (!res.ok) {
        setFetchError(data.error || "Unable to fetch data from Google Sheets.");
        return;
      }

      setItems(data.items || []);
      setConnected(Boolean(data.connected));
      setWarning(data.warning || null);
      setFetchError(null);
      setLastSyncedAt(data.updatedAt || new Date().toISOString());
    } catch (err) {
      setFetchError(
        err instanceof Error
          ? err.message
          : "Network error while syncing spreadsheet."
      );
    } finally {
      setIsInitialLoading(false);
    }
  }, []);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await fetchSnapshot(true);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Initial fetch + 4-second real-time polling while tab is visible
  useEffect(() => {
    let active = true;

    const runInitial = async () => {
      if (active) {
        await fetchSnapshot(true);
      }
    };
    void runInitial();

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchSnapshot(false);
      }
    }, POLL_INTERVAL_MS);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void fetchSnapshot(false);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      active = false;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [fetchSnapshot]);

  const handleOpenSelectModal = (ps: LiveProblemStatement) => {
    if (ps.isFull) return;
    setSubmitError(null);
    setSelectedPsCode(ps.psCode);
  };

  const handleConfirmSubmit = async (
    confirmedTeamName: string,
    psCode: string
  ) => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamName: confirmedTeamName, psCode }),
      });

      const data = (await res.json()) as {
        ok: boolean;
        error?: string;
        selection?: SelectionReceipt;
        snapshot?: SheetSnapshot;
      };

      if (!res.ok || !data.ok || !data.selection) {
        setSubmitError(
          data.error || "Could not lock Problem Statement. Please try again."
        );
        // Re-sync sheet immediately in case another team just took the slot
        void fetchSnapshot(true);
        return;
      }

      if (data.snapshot?.items) {
        setItems(data.snapshot.items);
        setLastSyncedAt(data.snapshot.updatedAt);
      } else {
        void fetchSnapshot(true);
      }

      setTeamName(data.selection.teamName);
      writeStoredReceipt(data.selection);
      setSelectedPsCode(null);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Network error while submitting selection."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleExpand = (psCode: string) => {
    setExpandedCodes((prev) => ({ ...prev, [psCode]: !prev[psCode] }));
  };

  const stats = useMemo(() => {
    const totalPs = items.length;
    const totalCapacity = items.reduce((acc, item) => acc + item.maxSlots, 0);
    const totalClaimed = items.reduce((acc, item) => acc + item.slotsTaken, 0);
    const fullCount = items.filter((item) => item.isFull).length;
    return { totalPs, totalCapacity, totalClaimed, fullCount };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (activeDomain !== "ALL" && item.domainKey !== activeDomain) return false;
      if (onlyAvailable && item.isFull) return false;
      if (!q) return true;
      return (
        item.psCode.toLowerCase().includes(q) ||
        item.heading.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.domainName.toLowerCase().includes(q)
      );
    });
  }, [items, activeDomain, onlyAvailable, searchQuery]);

  const groupedByDomain = useMemo(() => {
    const visibleDomains =
      activeDomain === "ALL"
        ? DOMAINS
        : DOMAINS.filter((d) => d.key === activeDomain);

    return visibleDomains.map((domain) => ({
      domain,
      problems: filteredItems.filter((item) => item.domainKey === domain.key),
    }));
  }, [activeDomain, filteredItems]);

  const formattedSyncTime = useMemo(() => {
    if (!lastSyncedAt) return "Syncing...";
    try {
      return new Date(lastSyncedAt).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    } catch {
      return lastSyncedAt;
    }
  }, [lastSyncedAt]);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
      {/* Live Sync Status Strip */}
      <section
        aria-live="polite"
        className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-900/15 bg-white px-4 py-3 shadow-xs"
      >
        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
          <span
            className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-bold ${
              connected
                ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-300"
                : "bg-amber-50 text-amber-900 ring-1 ring-amber-300"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                connected ? "animate-pulse bg-emerald-600" : "bg-amber-500"
              }`}
            />
            {connected ? "Live Google Sheets Sync" : "Spreadsheet Preview Mode"}
          </span>

          <span className="font-medium text-slate-600 tabular-nums">
            Last synced: <strong className="text-slate-900">{formattedSyncTime}</strong>
          </span>

          <span className="hidden text-slate-300 sm:inline">|</span>

          <span className="font-medium text-slate-600 tabular-nums">
            <strong className="text-slate-900">{stats.totalClaimed}</strong> /{" "}
            {stats.totalCapacity} slots claimed •{" "}
            <strong className="text-slate-900">
              {stats.totalPs - stats.fullCount}
            </strong>{" "}
            of {stats.totalPs} PS open
          </span>
        </div>

        <button
          type="button"
          onClick={() => void handleManualRefresh()}
          disabled={isRefreshing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
        >
          <svg
            className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z"
              clipRule="evenodd"
            />
          </svg>
          {isRefreshing ? "Syncing..." : "Refresh Sheet"}
        </button>
      </section>

      {/* Setup / Connection Notices */}
      {warning ? (
        <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <p className="font-bold">Google Sheets Setup Required</p>
          <p className="mt-1 text-xs leading-relaxed sm:text-sm">
            {warning} Deploy{" "}
            <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs font-semibold">
              apps-script/Code.gs
            </code>{" "}
            as a Google Apps Script Web App and set{" "}
            <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs font-semibold">
              APPS_SCRIPT_URL
            </code>{" "}
            in{" "}
            <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs font-semibold">
              .env.local
            </code>{" "}
            (or Vercel Environment Variables).
          </p>
        </div>
      ) : null}

      {fetchError ? (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-300 bg-red-50 p-4 text-sm font-medium text-red-900"
        >
          Spreadsheet sync error: {fetchError}
        </div>
      ) : null}

      {/* Confirmed Selection Receipt */}
      {receipt ? (
        <section
          aria-live="polite"
          className="mb-6 rounded-xl border-2 border-[#2E7D32] bg-gradient-to-r from-emerald-50 to-green-50 p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-sm bg-[#2E7D32] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-white">
                Selection Locked in Google Sheets
              </div>
              <h2 className="mt-2 text-lg font-extrabold text-slate-900 sm:text-xl">
                {receipt.teamName} → PS ID: {receipt.psCode} ({receipt.heading})
              </h2>
              <p className="mt-1 text-xs font-medium text-emerald-900 sm:text-sm">
                Domain: {receipt.domain} • Assigned Slot {receipt.assignedSlot} of 2 •
                Recorded at {receipt.timestamp}
              </p>
            </div>
            <button
              type="button"
              onClick={() => writeStoredReceipt(null)}
              className="rounded-lg border border-emerald-700/30 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100/60"
            >
              Dismiss Receipt
            </button>
          </div>
        </section>
      ) : null}

      {/* Step 1: Primary Team Name Input Card */}
      <section className="mb-6 rounded-xl border-2 border-[#1B4D3E]/25 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-sm bg-[#143D2B] text-xs font-bold text-white">
                1
              </span>
              <label
                htmlFor="team-name-input"
                className="text-sm font-bold uppercase tracking-wide text-[#143D2B]"
              >
                Enter Your Team Name
              </label>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Only your <strong>Team Name</strong> and selected <strong>PS ID</strong>{" "}
              are entered into the spreadsheet. Each team may choose{" "}
              <strong>one PS</strong>; each PS allows <strong>up to 2 teams</strong>.
            </p>
            <input
              id="team-name-input"
              type="text"
              maxLength={80}
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="Type your Team Name (e.g., EcoBuilders VVCE)"
              className="mt-3 w-full max-w-xl rounded-lg border-2 border-slate-300 bg-slate-50/50 px-4 py-2.5 text-sm font-semibold text-slate-900 outline-none transition focus:border-[#2E7D32] focus:bg-white focus:ring-2 focus:ring-[#66BB6A]/40"
            />
          </div>

          <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-950 md:max-w-xs">
            <p className="font-bold text-[#143D2B]">Step 2: Pick &amp; Confirm PS</p>
            <p className="mt-1 leading-relaxed text-emerald-900/90">
              Browse the 4 domains below and click <strong>Select Problem Statement</strong>.
              A confirmation popup will verify your Team Name and PS before locking.
            </p>
          </div>
        </div>
      </section>

      {/* Domain Tabs & Search Controls */}
      <section className="mb-6 space-y-3">
        <div
          role="tablist"
          aria-label="Filter Problem Statements by Domain"
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeDomain === "ALL"}
            onClick={() => setActiveDomain("ALL")}
            className={`rounded-lg border px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
              activeDomain === "ALL"
                ? "border-[#143D2B] bg-[#143D2B] text-white shadow-xs"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            All Domains ({items.length || 41})
          </button>

          {DOMAINS.map((domain) => {
            const domainItems = items.filter((i) => i.domainKey === domain.key);
            const openCount = domainItems.filter((i) => !i.isFull).length;
            const totalCount = domainItems.length || domain.count;
            const isSelected = activeDomain === domain.key;

            return (
              <button
                key={domain.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveDomain(domain.key)}
                className={`rounded-lg border px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                  isSelected
                    ? "border-[#143D2B] bg-[#143D2B] text-white shadow-xs"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className="opacity-75">{domain.number} · </span>
                {domain.shortName}{" "}
                <span
                  className={`ml-1 rounded-sm px-1.5 py-0.5 text-[11px] tabular-nums ${
                    isSelected
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {openCount}/{totalCount} open
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by PS code (e.g., AI 04, CE 03) or keyword..."
              aria-label="Search problem statements"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-[#2E7D32] focus:ring-2 focus:ring-[#66BB6A]/40"
            />
            <svg
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                clipRule="evenodd"
              />
            </svg>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 self-start rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:self-auto">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="h-4 w-4 accent-[#2E7D32]"
            />
            Show available PS only
          </label>
        </div>
      </section>

      {/* Loading Skeleton */}
      {isInitialLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="h-5 w-20 rounded bg-slate-200" />
              <div className="mt-3 h-5 w-4/5 rounded bg-slate-200" />
              <div className="mt-2 h-4 w-2/3 rounded bg-slate-100" />
              <div className="mt-8 h-9 w-full rounded bg-slate-200" />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-10">
          {groupedByDomain.map(({ domain, problems }) => {
            if (problems.length === 0) return null;
            const openInDomain = problems.filter((p) => !p.isFull).length;

            return (
              <section key={domain.key} aria-labelledby={`domain-${domain.key}`}>
                {/* Domain Banner */}
                <div
                  className="mb-4 flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
                  style={{ borderLeftWidth: "6px", borderLeftColor: domain.accentHex }}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-block rounded-sm px-2 py-0.5 text-xs font-extrabold text-white"
                        style={{ backgroundColor: domain.accentHex }}
                      >
                        DOMAIN {domain.number}
                      </span>
                      <h2
                        id={`domain-${domain.key}`}
                        className="text-base font-extrabold text-slate-900 sm:text-lg"
                      >
                        {domain.name}
                      </h2>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{domain.description}</p>
                  </div>
                  <div className="shrink-0 text-xs font-bold text-slate-700 tabular-nums">
                    {openInDomain} / {problems.length} available
                  </div>
                </div>

                {/* Problem Statement Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {problems.map((ps) => {
                    const isExpanded = Boolean(expandedCodes[ps.psCode]);
                    const slotStatusText = ps.isFull
                      ? `2/2 Full — Unavailable`
                      : ps.slotsRemaining === 1
                      ? `1/2 Slot Left`
                      : `2/2 Slots Available`;

                    const slotStatusStyle = ps.isFull
                      ? "bg-slate-100 text-slate-600 border-slate-300"
                      : ps.slotsRemaining === 1
                      ? "bg-amber-50 text-amber-900 border-amber-300"
                      : "bg-emerald-50 text-emerald-900 border-emerald-300";

                    return (
                      <article
                        key={ps.psCode}
                        className={`flex flex-col justify-between rounded-xl border-2 bg-white p-4 transition ${
                          ps.isFull
                            ? "border-slate-200 opacity-75"
                            : "border-slate-200 shadow-xs hover:border-[#66BB6A] hover:shadow-md"
                        }`}
                      >
                        <div>
                          {/* Top Row: PS Code + Slot Availability */}
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <span
                                className="rounded-sm px-2 py-0.5 text-xs font-extrabold tracking-wide text-white"
                                style={{ backgroundColor: domain.accentHex }}
                              >
                                PS ID: {ps.psCode}
                              </span>
                              {ps.isSoftwareBased ? (
                                <span className="rounded-sm border border-sky-200 bg-sky-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-sky-800">
                                  Software
                                </span>
                              ) : null}
                            </div>

                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${slotStatusStyle}`}
                            >
                              {slotStatusText}
                            </span>
                          </div>

                          {/* PS Heading */}
                          <h3 className="mt-3 text-base font-bold leading-snug text-slate-900">
                            {ps.heading}
                          </h3>

                          {/* 2 Visual Minecraft-style Slot Squares (privacy-safe) */}
                          <div className="mt-3 flex items-center gap-2">
                            <div
                              className="flex items-center gap-1.5"
                              aria-label={`${ps.slotsTaken} of ${ps.maxSlots} slots claimed`}
                            >
                              {Array.from({ length: ps.maxSlots }).map((_, slotIdx) => {
                                const isTaken = slotIdx < ps.slotsTaken;
                                return (
                                  <span
                                    key={slotIdx}
                                    title={isTaken ? "Slot claimed" : "Slot open"}
                                    className={`inline-block h-3.5 w-3.5 rounded-[2px] border ${
                                      isTaken
                                        ? ps.isFull
                                          ? "border-slate-500 bg-slate-400"
                                          : "border-amber-700 bg-amber-500"
                                        : "border-emerald-700 bg-[#66BB6A]"
                                    }`}
                                  />
                                );
                              })}
                            </div>
                            <span className="text-[11px] font-medium text-slate-500">
                              {ps.slotsTaken} claimed • {ps.slotsRemaining} open
                            </span>
                          </div>

                          {/* Expandable Booklet Problem Statement */}
                          {ps.summary ? (
                            <div className="mt-3">
                              <button
                                type="button"
                                onClick={() => toggleExpand(ps.psCode)}
                                aria-expanded={isExpanded}
                                className="text-xs font-semibold text-[#1B4D3E] underline decoration-emerald-400 underline-offset-2 hover:text-[#2E7D32]"
                              >
                                {isExpanded ? "Hide problem summary" : "Read problem summary"}
                              </button>
                              {isExpanded ? (
                                <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs leading-relaxed text-slate-700">
                                  {ps.summary}
                                </p>
                              ) : null}
                            </div>
                          ) : null}
                        </div>

                        {/* Action Button */}
                        <div className="mt-4 border-t border-slate-100 pt-3">
                          <button
                            type="button"
                            disabled={ps.isFull}
                            onClick={() => handleOpenSelectModal(ps)}
                            className={`w-full rounded-lg px-4 py-2.5 text-sm font-bold transition ${
                              ps.isFull
                                ? "cursor-not-allowed bg-slate-200 text-slate-500"
                                : "bg-[#143D2B] text-white shadow-xs hover:bg-[#2E7D32] active:scale-[0.99]"
                            }`}
                          >
                            {ps.isFull ? "PS Full (2/2 Taken)" : "Select Problem Statement"}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}

          {filteredItems.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-base font-bold text-slate-800">
                No Problem Statements match your filter
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Try clearing the search box or disabling &ldquo;Show available PS only&rdquo;.
              </p>
            </div>
          ) : null}
        </div>
      )}

      {/* Brochure Prizes & Organizer Footer Info */}
      <footer className="mt-14 rounded-xl border border-emerald-900/15 bg-white p-6 text-xs text-slate-600 shadow-xs">
        <div className="grid gap-6 md:grid-cols-3">
          <div>
            <p className="font-bold uppercase tracking-wider text-[#143D2B]">
              Prize Pool ({HACKATHON_INFO.prizes.total})
            </p>
            <p className="mt-1.5 font-semibold text-slate-800">
              1st: {HACKATHON_INFO.prizes.first} • 2nd: {HACKATHON_INFO.prizes.second} •
              3rd: {HACKATHON_INFO.prizes.third}
            </p>
            <p className="mt-1 text-slate-500">{HACKATHON_INFO.prizes.note}</p>
          </div>

          <div>
            <p className="font-bold uppercase tracking-wider text-[#143D2B]">
              Student Co-ordinators
            </p>
            <ul className="mt-1.5 space-y-1">
              {HACKATHON_INFO.contacts.students.map((c) => (
                <li key={c.name}>
                  <strong className="text-slate-800">{c.name}</strong> ({c.role}) •{" "}
                  {c.phone}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-bold uppercase tracking-wider text-[#143D2B]">
              Faculty Co-ordinators &amp; Help
            </p>
            <ul className="mt-1.5 space-y-1">
              {HACKATHON_INFO.contacts.faculty.map((c) => (
                <li key={c.name}>
                  <strong className="text-slate-800">{c.name}</strong> ({c.role}) •{" "}
                  {c.phone}
                </li>
              ))}
              <li className="pt-1">
                Email:{" "}
                <a
                  href={`mailto:${HACKATHON_INFO.contacts.email}`}
                  className="font-semibold text-[#1B4D3E] underline"
                >
                  {HACKATHON_INFO.contacts.email}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </footer>

      {/* Explicit Confirmation Modal */}
      {selectedPs ? (
        <ConfirmSelectionModal
          key={selectedPs.psCode}
          problem={selectedPs}
          initialTeamName={teamName}
          isSubmitting={isSubmitting}
          errorMessage={submitError}
          onClose={() => {
            if (!isSubmitting) {
              setSelectedPsCode(null);
              setSubmitError(null);
            }
          }}
          onTeamNameChange={setTeamName}
          onConfirm={handleConfirmSubmit}
        />
      ) : null}
    </main>
  );
}
