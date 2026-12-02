"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { DOMAINS, HACKATHON_INFO } from "@/data/problemStatements";
import type {
  LiveProblemStatement,
  SelectionReceipt,
  SheetSnapshot,
} from "@/lib/sheets";
import { ConfirmSelectionModal } from "./ConfirmSelectionModal";
import { LogoSlot } from "./LogoSlot";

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
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Only 2 fields: Team Name + Selected PS ID
  const [teamName, setTeamName] = useState<string>("");
  const [selectedPsCode, setSelectedPsCode] = useState<string | null>(null);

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

  // Initial fetch + 4-second real-time polling from Google Sheets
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

  const groupedByDomain = useMemo(() => {
    return DOMAINS.map((domain) => ({
      domain,
      problems: items.filter((item) => item.domainKey === domain.key),
    }));
  }, [items]);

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
    <>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {/* Centered Team Name Input (Middle of Screen Focus) */}
        <section className="mx-auto mb-10 max-w-2xl rounded-2xl border border-emerald-600/40 bg-[#111D16] p-6 text-center shadow-lg sm:p-8">
          <div className="mb-3 flex items-center justify-center gap-2 font-mono text-xs text-emerald-300">
            <span
              className={`h-2 w-2 rounded-full ${
                connected ? "animate-pulse bg-emerald-400" : "bg-amber-400"
              }`}
            />
            <span>
              {connected ? "LIVE GOOGLE SHEETS SYNC" : "CONNECTING TO SHEET"} •{" "}
              {formattedSyncTime}
            </span>
            <button
              type="button"
              onClick={() => void handleManualRefresh()}
              disabled={isRefreshing}
              className="ml-1 rounded border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-50"
            >
              {isRefreshing ? "Syncing..." : "Sync"}
            </button>
          </div>

          <label
            htmlFor="team-name-input"
            className="block text-xl font-extrabold tracking-tight text-white sm:text-2xl"
          >
            Enter Your Team Name
          </label>
          <p className="mt-1 text-xs text-slate-300 sm:text-sm">
            Enter your team name below, then click <strong>Select</strong> on any
            available Problem Statement.
          </p>

          <input
            id="team-name-input"
            type="text"
            maxLength={80}
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            placeholder="Type your Team Name here..."
            className="mt-4 w-full rounded-xl border border-emerald-600/40 bg-[#09110D] px-4 py-3.5 text-center text-base font-bold text-white placeholder:font-normal placeholder:text-slate-400 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/25 sm:text-lg"
          />

          {fetchError ? (
            <p
              role="alert"
              className="mt-3 rounded-lg border border-red-400/40 bg-red-950/50 px-3 py-2 text-xs font-medium text-red-200"
            >
              {fetchError}
            </p>
          ) : null}
        </section>

        {/* Confirmed Selection Receipt */}
        {receipt ? (
          <section
            aria-live="polite"
            className="mx-auto mb-10 max-w-3xl rounded-xl border-2 border-[#4ADE80] bg-[#0F2418] p-5 text-center shadow-[0_0_25px_rgba(74,222,128,0.18)]"
          >
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#4ADE80]">
              Selection Confirmed in Google Sheets
            </p>
            <h2 className="mt-1.5 text-lg font-extrabold text-white sm:text-xl">
              {receipt.teamName} → PS ID: {receipt.psCode}
            </h2>
            <p className="mt-1 text-sm text-emerald-100/90">{receipt.heading}</p>
            <p className="mt-1 font-mono text-xs text-emerald-300/80">
              {receipt.domain} • Slot {receipt.assignedSlot}/2 • {receipt.timestamp}
            </p>
            <button
              type="button"
              onClick={() => writeStoredReceipt(null)}
              className="mt-3 rounded-md border border-white/20 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-200 hover:bg-white/10"
            >
              Dismiss
            </button>
          </section>
        ) : null}

        {/* Single-Page List of All 41 Problem Statements Separated by Domain */}
        {isInitialLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-20 animate-pulse rounded-xl border border-white/10 bg-white/5"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-12">
            {groupedByDomain.map(({ domain, problems }) => (
              <section key={domain.key} aria-labelledby={`domain-${domain.key}`}>
                {/* Domain Section Header */}
                <div className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b border-emerald-700/40 pb-3">
                  <div>
                    <p className="font-mono text-xs font-bold uppercase tracking-widest text-emerald-400">
                      {"// "}DOMAIN {domain.number}
                    </p>
                    <h2
                      id={`domain-${domain.key}`}
                      className="mt-0.5 text-2xl font-black tracking-tight text-slate-100 sm:text-3xl"
                    >
                      {domain.name}
                    </h2>
                    <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                      {domain.description}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-emerald-300 tabular-nums">
                    {problems.filter((p) => !p.isFull).length} / {problems.length}{" "}
                    PS OPEN
                  </span>
                </div>

                {/* Problem Statement Rows */}
                <div className="grid gap-3">
                  {problems.map((ps) => {
                    const slotLabel = ps.isFull
                      ? "2/2 FULL"
                      : ps.slotsRemaining === 1
                      ? "1/2 LEFT"
                      : "2/2 OPEN";

                    const slotBadgeClass = ps.isFull
                      ? "border-slate-700 bg-slate-800/70 text-slate-400"
                      : ps.slotsRemaining === 1
                      ? "border-amber-600/50 bg-amber-950/60 text-amber-300"
                      : "border-emerald-700/50 bg-emerald-950/70 text-emerald-300";

                    return (
                      <div
                        key={ps.psCode}
                        className={`flex flex-col justify-between gap-4 rounded-xl border p-4 transition sm:flex-row sm:items-center ${
                          ps.isFull
                            ? "border-white/5 bg-[#0E1612] opacity-65"
                            : "border-white/10 bg-[#121E18] hover:border-emerald-500/50"
                        }`}
                      >
                        <div className="flex items-start gap-3 sm:items-center">
                          <span className="shrink-0 rounded-md border border-emerald-500/30 bg-emerald-900/70 px-2.5 py-1 font-mono text-xs font-extrabold text-emerald-100">
                            {ps.psCode}
                          </span>
                          <div>
                            <h3 className="text-sm font-bold text-slate-100 sm:text-base">
                              {ps.heading}
                            </h3>
                            {ps.isSoftwareBased ? (
                              <span className="mt-1 inline-block rounded border border-sky-400/30 bg-sky-950/50 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-sky-300">
                                Software-Based
                              </span>
                            ) : null}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                          <span
                            className={`rounded-md border px-2.5 py-1 font-mono text-xs font-bold tabular-nums ${slotBadgeClass}`}
                          >
                            {slotLabel}
                          </span>

                          <button
                            type="button"
                            disabled={ps.isFull}
                            onClick={() => handleOpenSelectModal(ps)}
                            className={`rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider transition sm:text-sm ${
                              ps.isFull
                                ? "cursor-not-allowed border border-white/10 bg-white/5 text-slate-500"
                                : "bg-[#16A34A] text-white hover:bg-[#15803D]"
                            }`}
                          >
                            {ps.isFull ? "Full" : "Select"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      {/* Proper Footer (Club Name, Affiliations, Prizes & Contacts) */}
      <footer className="mt-14 border-t border-emerald-700/40 bg-[#080E0A] text-slate-300">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-3">
            {/* Brand & Affiliations */}
            <div className="space-y-5">
              <div>
                <h3 className="text-2xl font-black tracking-wide text-emerald-300">
                  {HACKATHON_INFO.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  {HACKATHON_INFO.subtitle} — {HACKATHON_INFO.tagline}
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    {"// "}ORGANISED BY
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-2.5">
                    <LogoSlot
                      src="/logos/vvce.png"
                      alt="VVCE Logo"
                      fallbackTitle="VVCE"
                      size="sm"
                    />
                    <LogoSlot
                      src="/logos/civil.png"
                      alt="Civil Dept Logo"
                      fallbackTitle="CIVIL"
                      size="sm"
                    />
                    <LogoSlot
                      src="/logos/ivc.png"
                      alt="IVC Logo"
                      fallbackTitle="IVC"
                      size="sm"
                    />
                    <span className="text-xs font-semibold text-white">
                      Innovators &amp; Visionaries Club (IVC) &amp; Dept. of Civil
                      Engineering, VVCE
                    </span>
                  </div>
                </div>

                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    {"// "}IN COLLABORATION WITH
                  </p>
                  <div className="mt-2 flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/5 p-2.5">
                    <LogoSlot
                      src="/logos/inunity.png"
                      alt="inunity Logo"
                      fallbackTitle="inunity"
                      size="sm"
                    />
                    <span className="text-xs font-semibold text-white">
                      {HACKATHON_INFO.collaborator}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Event & Prize Info */}
            <div className="space-y-4">
              <h4 className="font-mono text-sm font-bold uppercase tracking-wider text-white">
                {"// "}EVENT &amp; REWARDS
              </h4>
              <ul className="space-y-2.5 text-xs leading-relaxed text-slate-300">
                <li>
                  <span className="font-semibold text-[#4ADE80]">Dates:</span>{" "}
                  {HACKATHON_INFO.dates} (24 Hours)
                </li>
                <li>
                  <span className="font-semibold text-[#4ADE80]">Venue:</span>{" "}
                  {HACKATHON_INFO.venue}
                </li>
                <li>
                  <span className="font-semibold text-[#4ADE80]">
                    Total Prize Pool:
                  </span>{" "}
                  {HACKATHON_INFO.prizes.total} (1st: {HACKATHON_INFO.prizes.first} •
                  2nd: {HACKATHON_INFO.prizes.second} • 3rd:{" "}
                  {HACKATHON_INFO.prizes.third} per domain)
                </li>
                <li>
                  <span className="font-semibold text-[#4ADE80]">
                    PS Allocation Rule:
                  </span>{" "}
                  One Problem Statement per team; maximum of 2 teams per Problem
                  Statement (First Come, First Served).
                </li>
              </ul>
            </div>

            {/* Helpline & Contact */}
            <div className="space-y-4">
              <h4 className="font-mono text-sm font-bold uppercase tracking-wider text-white">
                {"// "}HELPLINE &amp; CONTACT
              </h4>
              <div className="space-y-3 text-xs">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-emerald-400">
                    Student Co-ordinators
                  </p>
                  {HACKATHON_INFO.contacts.students.map((c) => (
                    <p key={c.name} className="mt-1 text-slate-200">
                      <strong>{c.name}</strong> ({c.role}):{" "}
                      <a
                        href={`tel:${c.phone.replace(/\s+/g, "")}`}
                        className="text-[#4ADE80] hover:underline"
                      >
                        {c.phone}
                      </a>
                    </p>
                  ))}
                </div>

                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-emerald-400">
                    Faculty Co-ordinators
                  </p>
                  {HACKATHON_INFO.contacts.faculty.map((c) => (
                    <p key={c.name} className="mt-1 text-slate-200">
                      <strong>{c.name}</strong> ({c.role}):{" "}
                      <a
                        href={`tel:${c.phone.replace(/\s+/g, "")}`}
                        className="text-[#4ADE80] hover:underline"
                      >
                        {c.phone}
                      </a>
                    </p>
                  ))}
                </div>

                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-emerald-400">
                    Official Email
                  </p>
                  <a
                    href={`mailto:${HACKATHON_INFO.contacts.email}`}
                    className="mt-1 inline-block font-semibold text-[#4ADE80] hover:underline"
                  >
                    {HACKATHON_INFO.contacts.email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6 text-center font-mono text-xs text-slate-500">
            © 2026 | SUSTAIN-IQ | Innovators &amp; Visionaries Club (IVC) &amp;
            Department of Civil Engineering, VVCE, Mysuru. All Rights Reserved.
          </div>
        </div>
      </footer>

      {/* Confirmation Modal */}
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
    </>
  );
}
