"use client";

import { useEffect, useRef, useState } from "react";
import type { LiveProblemStatement } from "@/lib/sheets";

interface ConfirmSelectionModalProps {
  problem: LiveProblemStatement;
  initialTeamName: string;
  isSubmitting: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onTeamNameChange: (value: string) => void;
  onConfirm: (teamName: string, psCode: string) => Promise<void>;
}

export function ConfirmSelectionModal({
  problem,
  initialTeamName,
  isSubmitting,
  errorMessage,
  onClose,
  onTeamNameChange,
  onConfirm,
}: ConfirmSelectionModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [draftTeamName, setDraftTeamName] = useState(initialTeamName);
  const [localError, setLocalError] = useState<string | null>(null);
  const [step, setStep] = useState<"edit-name" | "confirm">(() =>
    initialTeamName.trim().length >= 2 ? "confirm" : "edit-name"
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
    return () => {
      if (dialog && dialog.open) {
        dialog.close();
      }
    };
  }, []);

  const handleCancel = (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!isSubmitting) {
      onClose();
    }
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current && !isSubmitting) {
      onClose();
    }
  };

  const normalizedDraft = draftTeamName.trim().replace(/\s+/g, " ");

  const handleProceedToConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (normalizedDraft.length < 2 || normalizedDraft.length > 80) {
      setLocalError("Please enter a valid Team Name (2 to 80 characters).");
      return;
    }
    setLocalError(null);
    onTeamNameChange(normalizedDraft);
    setStep("confirm");
  };

  const handleFinalConfirm = async () => {
    if (normalizedDraft.length < 2 || normalizedDraft.length > 80) {
      setLocalError("Please enter a valid Team Name (2 to 80 characters).");
      setStep("edit-name");
      return;
    }
    setLocalError(null);
    await onConfirm(normalizedDraft, problem.psCode);
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      aria-labelledby="confirm-modal-title"
      aria-describedby="confirm-modal-desc"
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border-2 border-[#4ADE80]/60 bg-[#0B1711] p-0 text-slate-100 shadow-[0_0_50px_rgba(74,222,128,0.2)] backdrop:bg-black/80 backdrop:backdrop-blur-xs"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <span className="inline-block rounded-sm bg-[#4ADE80] px-2.5 py-0.5 font-mono text-xs font-extrabold uppercase tracking-wider text-black">
              PS ID: {problem.psCode}
            </span>
            <h2
              id="confirm-modal-title"
              className="mt-2 text-lg font-bold text-white"
            >
              {step === "edit-name"
                ? "Enter Your Team Name"
                : "Confirm Your Selection"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close confirmation dialog"
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>

        <div id="confirm-modal-desc" className="mt-4 space-y-4">
          {/* Selected PS summary */}
          <div className="rounded-lg border border-[#4ADE80]/30 bg-[#4ADE80]/10 p-3.5">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#86EFAC]">
              Selected Problem Statement
            </p>
            <p className="mt-1 text-sm font-bold text-white">
              {problem.psCode} — {problem.heading}
            </p>
            <p className="mt-1 text-xs text-emerald-200/80">
              {problem.domainName} • {problem.slotsRemaining} of {problem.maxSlots}{" "}
              slot{problem.maxSlots > 1 ? "s" : ""} available
            </p>
          </div>

          {step === "edit-name" ? (
            <form onSubmit={handleProceedToConfirm} className="space-y-4">
              <div>
                <label
                  htmlFor="modal-team-name"
                  className="block text-sm font-semibold text-slate-200"
                >
                  Team Name <span className="text-red-400">*</span>
                </label>
                <input
                  id="modal-team-name"
                  type="text"
                  autoFocus
                  maxLength={80}
                  value={draftTeamName}
                  onChange={(e) => setDraftTeamName(e.target.value)}
                  placeholder="Enter your Team Name"
                  className="mt-1.5 w-full rounded-lg border border-white/20 bg-black/50 px-3.5 py-2.5 text-sm font-medium text-white outline-none focus:border-[#4ADE80] focus:ring-2 focus:ring-[#4ADE80]/30"
                />
              </div>

              {localError || errorMessage ? (
                <div
                  role="alert"
                  className="rounded-lg border border-red-400/40 bg-red-950/60 px-3 py-2 text-xs font-medium text-red-200"
                >
                  {localError || errorMessage}
                </div>
              ) : null}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#4ADE80] px-4 py-2 text-sm font-bold text-black hover:bg-[#22C55E]"
                >
                  Review &amp; Confirm
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="rounded-lg border border-white/15 bg-black/40 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Team Name
                  </span>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setStep("edit-name")}
                    className="text-xs font-semibold text-[#4ADE80] underline hover:text-[#86EFAC] disabled:opacity-40"
                  >
                    Edit
                  </button>
                </div>
                <p className="mt-1 text-base font-bold text-white">
                  {normalizedDraft}
                </p>
              </div>

              <div className="rounded-lg border border-amber-400/35 bg-amber-950/40 p-3 text-xs leading-relaxed text-amber-100">
                <span className="font-bold text-amber-300">Confirm Selection:</span>{" "}
                Only <span className="font-semibold">Team Name</span> and{" "}
                <span className="font-semibold">PS ID ({problem.psCode})</span> will
                be entered into Google Sheets. Each team gets{" "}
                <span className="font-semibold">1 PS</span>, and selections are final.
              </div>

              {localError || errorMessage ? (
                <div
                  role="alert"
                  className="rounded-lg border border-red-400/40 bg-red-950/60 px-3 py-2 text-xs font-medium text-red-200"
                >
                  {localError || errorMessage}
                </div>
              ) : null}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleFinalConfirm}
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#4ADE80] px-5 py-2 text-sm font-extrabold text-black transition hover:bg-[#22C55E] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />
                      Saving...
                    </>
                  ) : (
                    "Confirm & Lock PS"
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
