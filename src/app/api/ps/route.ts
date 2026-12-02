import { connection } from "next/server";
import { NextRequest, NextResponse } from "next/server";
import { fetchLiveProblemStatements } from "@/lib/sheets";

export async function GET(request: NextRequest) {
  await connection();

  const forceFresh = request.nextUrl.searchParams.get("fresh") === "1";

  try {
    const snapshot = await fetchLiveProblemStatements(forceFresh);
    return NextResponse.json(snapshot, {
      status: 200,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch live spreadsheet data.";
    return NextResponse.json(
      {
        connected: false,
        error: message,
      },
      {
        status: 502,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  }
}
