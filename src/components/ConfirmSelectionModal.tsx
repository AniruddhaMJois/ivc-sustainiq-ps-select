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
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border-2 border-[#1B4D3E] bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/60 backdrop:backdrop-blur-xs"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <span className="inline-block rounded-sm bg-[#143D2B] px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-100">
              PS ID: {problem.psCode}
            </span>
            <h2
              id="confirm-modal-title"
              className="mt-2 text-lg font-bold text-slate-900"
            >
              {step === "edit-name"
                ? "Enter Your Team Name"
                : "Confirm Problem Statement Selection"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close confirmation dialog"
            className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-40"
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
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
              Selected Problem Statement
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900">
              {problem.psCode} — {problem.heading}
            </p>
            <p className="mt-0.5 text-xs font-medium text-emerald-900/80">
              Domain: {problem.domainName} • {problem.slotsRemaining} of{" "}
              {problem.maxSlots} slot{problem.maxSlots > 1 ? "s" : ""} currently available
            </p>
          </div>

          {step === "edit-name" ? (
            <form onSubmit={handleProceedToConfirm} className="space-y-4">
              <div>
                <label
                  htmlFor="modal-team-name"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Team Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="modal-team-name"
                  type="text"
                  autoFocus
                  maxLength={80}
                  value={draftTeamName}
                  onChange={(e) => setDraftTeamName(e.target.value)}
                  placeholder="Enter your exact registered Team Name"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 shadow-xs outline-none focus:border-[#2E7D32] focus:ring-2 focus:ring-[#66BB6A]/40"
                />
                <p className="mt-1 text-xs text-slate-500">
                  You will be asked to confirm one more time before saving to Google Sheets.
                </p>
              </div>

              {localError || errorMessage ? (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
                >
                  {localError || errorMessage}
                </div>
              ) : null}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1B4D3E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#143D2B]"
                >
                  Review &amp; Confirm
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Team Name
                  </span>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setStep("edit-name")}
                    className="text-xs font-semibold text-[#1B4D3E] underline hover:text-[#2E7D32] disabled:opacity-40"
                  >
                    Edit Name
                  </button>
                </div>
                <p className="mt-1 text-base font-bold text-slate-900">
                  {normalizedDraft}
                </p>
              </div>

              <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
                <span className="font-bold">Final Confirmation:</span> Only your{" "}
                <span className="font-semibold">Team Name</span> and{" "}
                <span className="font-semibold">PS ID ({problem.psCode})</span> will
                be entered into Google Sheets. Each team can select only{" "}
                <span className="font-semibold">one</span> PS, and each PS holds a
                maximum of <span className="font-semibold">two teams</span>. Once
                confirmed, it cannot be changed on the portal.
              </div>

              {localError || errorMessage ? (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
                >
                  {localError || errorMessage}
                </div>
              ) : null}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleFinalConfirm}
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2E7D32] px-5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#1B5E20] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Saving to Sheet...
                    </>
                  ) : (
                    "Yes, Confirm & Lock PS"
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
