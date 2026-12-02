import { NextRequest, NextResponse } from "next/server";
import { submitSelectionToSheet } from "@/lib/sheets";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_JSON", error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const rawTeamName =
    typeof body === "object" && body !== null && "teamName" in body
      ? String((body as { teamName: unknown }).teamName ?? "")
      : "";
  const rawPsCode =
    typeof body === "object" && body !== null && "psCode" in body
      ? String((body as { psCode: unknown }).psCode ?? "")
      : "";

  const teamName = rawTeamName.trim().replace(/\s+/g, " ");
  const psCode = rawPsCode.trim();

  if (teamName.length < 2 || teamName.length > 80) {
    return NextResponse.json(
      {
        ok: false,
        code: "INVALID_TEAM_NAME",
        error: "Please enter a valid Team Name (between 2 and 80 characters).",
      },
      { status: 400 }
    );
  }

  if (!psCode) {
    return NextResponse.json(
      {
        ok: false,
        code: "INVALID_PS",
        error: "Please select a Problem Statement.",
      },
      { status: 400 }
    );
  }

  try {
    const result = await submitSelectionToSheet({ teamName, psCode });
    if (!result.ok) {
      return NextResponse.json(
        {
          ok: false,
          code: result.code,
          error: result.error,
        },
        { status: result.status }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        selection: result.selection,
        snapshot: result.snapshot,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to save selection to spreadsheet.";
    return NextResponse.json(
      {
        ok: false,
        code: "INTERNAL_ERROR",
        error: message,
      },
      { status: 500 }
    );
  }
}
