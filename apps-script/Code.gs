/**
 * SUSTAIN-IQ 2026 — Problem Statement Selection Google Apps Script
 * -------------------------------------------------------------------
 * Sheet Structure:
 * 1. "ProblemStatements" tab: PS ID | Domain | PS Heading | Max Slots | Slots Taken | Status
 * 2. "Selections" tab:        Team Name | PS ID   (only the 2 submitted fields)
 *
 * Setup:
 * 1. Create a new Google Sheet.
 * 2. Open Extensions -> Apps Script.
 * 3. Paste this entire file into Code.gs and save.
 * 4. Select "setupSustainIQSheet" from the function dropdown and click Run (grant permissions).
 * 5. Click Deploy -> New deployment -> Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Copy the Web App URL into your Next.js .env.local / Vercel env as APPS_SCRIPT_URL.
 */

const PS_SHEET_NAME = "ProblemStatements";
const SELECTIONS_SHEET_NAME = "Selections";
const MAX_SLOTS_PER_PS = 2;

// Columns in ProblemStatements (1-indexed)
const PS_COL = {
  PS_ID: 1,      // A
  DOMAIN: 2,     // B
  HEADING: 3,    // C
  MAX_SLOTS: 4,  // D
  TAKEN: 5,      // E (formula: =COUNTIF(Selections!B:B, A2))
  STATUS: 6,     // F (formula: =IF(E2>=D2,"FULL",IF(E2=1,"1/2 LEFT","OPEN")))
};

// Columns in Selections (1-indexed) — ONLY Team Name and PS ID
const SEL_COL = {
  TEAM_NAME: 1,  // A
  PS_ID: 2,      // B
};

const INITIAL_PROBLEM_STATEMENTS = [
  // Domain 01 / AI (11)
  ["AI 01", "AI, Data Science & Digital Innovation", "Mangrove Carbon Credit Verification and Monitoring"],
  ["AI 02", "AI, Data Science & Digital Innovation", "Multi-Sensor Satellite Data Fusion and Reconstruction of Missing Earth Observation Data"],
  ["AI 03", "AI, Data Science & Digital Innovation", "Crop Stress, Soil Health and Pest Detection"],
  ["AI 04", "AI, Data Science & Digital Innovation", "Intelligent Civic Complaint Management"],
  ["AI 05", "AI, Data Science & Digital Innovation", "River Water Quality Monitoring and Pollution Prediction"],
  ["AI 06", "AI, Data Science & Digital Innovation", "Integrated Land Intelligence, Governance and Sustainable Land Management"],
  ["AI 07", "AI, Data Science & Digital Innovation", "Environmental Impact Prediction of Infrastructure Projects"],
  ["AI 08", "AI, Data Science & Digital Innovation", "Autonomous Climate-Adaptive Agricultural Decision-Making"],
  ["AI 09", "AI, Data Science & Digital Innovation", "Intelligent Medical Record Analysis and Diagnostic Conflict Detection"],
  ["AI 10", "AI, Data Science & Digital Innovation", "Multimodal Communication Intelligence for Non-Verbal Individuals"],
  ["AI 11", "AI, Data Science & Digital Innovation", "Intelligent Detection of Financial and Government Tender Irregularities"],

  // Domain 02 / IoT (9)
  ["IoT 01", "IoT, Embedded Systems & Smart Systems", "Intelligent Battery Health and Second-Life Assessment System"],
  ["IoT 02", "IoT, Embedded Systems & Smart Systems", "Autonomous Underground Drainage and Sewer Health Monitoring"],
  ["IoT 03", "IoT, Embedded Systems & Smart Systems", "Autonomous Structural Health Monitoring of Bridges"],
  ["IoT 04", "IoT, Embedded Systems & Smart Systems", "Real-Time Railway Track Health and Failure Prediction"],
  ["IoT 05", "IoT, Embedded Systems & Smart Systems", "Intelligent EV Motor Failure Detection and Predictive Diagnostics"],
  ["IoT 06", "IoT, Embedded Systems & Smart Systems", "Intelligent Underground Water Pipeline Leakage Localisation"],
  ["IoT 07", "IoT, Embedded Systems & Smart Systems", "Underwater Wireless Sensor Communication and Data Acquisition"],
  ["IoT 08", "IoT, Embedded Systems & Smart Systems", "Smart Waste Segregation and Recycling System"],
  ["IoT 09", "IoT, Embedded Systems & Smart Systems", "Low-Cost Real-Time Mine Subsidence Monitoring and Early Warning System"],

  // Domain 03 / CE (10)
  ["CE 01", "Clean Energy & Sustainable Engineering", "Case: X's Solar Forecast"],
  ["CE 02", "Clean Energy & Sustainable Engineering", "Case: X's Rooftop Solar Quote"],
  ["CE 03", "Clean Energy & Sustainable Engineering", "Case: X's Charging Queue"],
  ["CE 04", "Clean Energy & Sustainable Engineering", "Case: X's Summer Bills"],
  ["CE 05", "Clean Energy & Sustainable Engineering", "Case: X's Campus Carbon Ledger"],
  ["CE 06", "Clean Energy & Sustainable Engineering", "Case: X's Onion Shed"],
  ["CE 07", "Clean Energy & Sustainable Engineering", "Case: X's Dusty Fields"],
  ["CE 08", "Clean Energy & Sustainable Engineering", "Case: X's Cold Biogas"],
  ["CE 09", "Clean Energy & Sustainable Engineering", "Case: X's Dump"],
  ["CE 10", "Clean Energy & Sustainable Engineering", "Case: X's Noon Surplus"],

  // Domain 04 / SI (11)
  ["SI 01", "Smart Infrastructure & Environmental Sustainability", "Case: X's Dry Borewell"],
  ["SI 02", "Smart Infrastructure & Environmental Sustainability", "Case: X's Campus Wetland"],
  ["SI 03", "Smart Infrastructure & Environmental Sustainability", "Case: X's Missing Water"],
  ["SI 04", "Smart Infrastructure & Environmental Sustainability", "Case: X's Ash Hills"],
  ["SI 05", "Smart Infrastructure & Environmental Sustainability", "Case: X's Rubble"],
  ["SI 06", "Smart Infrastructure & Environmental Sustainability", "Case: X's Pressure Surge"],
  ["SI 07", "Smart Infrastructure & Environmental Sustainability", "Case: X's Reservoir"],
  ["SI 08", "Smart Infrastructure & Environmental Sustainability", "Case: X's Office Block"],
  ["SI 09", "Smart Infrastructure & Environmental Sustainability", "Case: X's Vanishing Ponds"],
  ["SI 10", "Smart Infrastructure & Environmental Sustainability", "Case: X's Zone"],
  ["SI 11", "Smart Infrastructure & Environmental Sustainability", "Case: Smart Lake Monitoring and Management System"],
];

/**
 * Run this function ONCE from the Apps Script editor to initialize both tabs.
 * Safe-guarded: will not overwrite existing data if already populated.
 */
function setupSustainIQSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  let psSheet = ss.getSheetByName(PS_SHEET_NAME);
  if (!psSheet) {
    psSheet = ss.insertSheet(PS_SHEET_NAME);
  }

  if (psSheet.getLastRow() > 1) {
    throw new Error(
      "ProblemStatements sheet already has data. Clear it manually before re-running setup."
    );
  }

  // Create Selections tab first so formulas in ProblemStatements resolve cleanly
  let selectionsSheet = ss.getSheetByName(SELECTIONS_SHEET_NAME);
  if (!selectionsSheet) {
    selectionsSheet = ss.insertSheet(SELECTIONS_SHEET_NAME);
  }
  if (selectionsSheet.getLastRow() === 0) {
    const selHeaders = ["Team Name", "PS ID"];
    selectionsSheet.getRange(1, 1, 1, selHeaders.length).setValues([selHeaders]);
    selectionsSheet.setFrozenRows(1);
    selectionsSheet
      .getRange(1, 1, 1, selHeaders.length)
      .setBackground("#143D2B")
      .setFontColor("#FFFFFF")
      .setFontWeight("bold");
    selectionsSheet.setColumnWidth(1, 260);
    selectionsSheet.setColumnWidth(2, 120);
  }

  psSheet.clear();
  const psHeaders = [
    "PS ID",
    "Domain",
    "PS Heading",
    "Max Slots",
    "Slots Taken",
    "Status",
  ];
  psSheet.getRange(1, 1, 1, psHeaders.length).setValues([psHeaders]);

  const rows = INITIAL_PROBLEM_STATEMENTS.map((item, idx) => {
    const rowNum = idx + 2;
    return [
      item[0],
      item[1],
      item[2],
      MAX_SLOTS_PER_PS,
      `=COUNTIF(${SELECTIONS_SHEET_NAME}!B:B, A${rowNum})`,
      `=IF(E${rowNum}>=D${rowNum},"FULL",IF(E${rowNum}=1,"1/2 LEFT","OPEN"))`,
    ];
  });

  psSheet.getRange(2, 1, rows.length, psHeaders.length).setValues(rows);

  psSheet.setFrozenRows(1);
  psSheet
    .getRange(1, 1, 1, psHeaders.length)
    .setBackground("#143D2B")
    .setFontColor("#FFFFFF")
    .setFontWeight("bold");
  psSheet.setColumnWidth(1, 100);
  psSheet.setColumnWidth(2, 300);
  psSheet.setColumnWidth(3, 480);
  psSheet.setColumnWidth(4, 100);
  psSheet.setColumnWidth(5, 110);
  psSheet.setColumnWidth(6, 110);
}

function normalizeText_(value) {
  return String(value || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function cleanText_(value) {
  return String(value || "")
    .trim()
    .replace(/\s+/g, " ");
}

function formatIstTimestamp_(date) {
  return Utilities.formatDate(date, "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss 'IST'");
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/**
 * Reads all PS rows and counts slots directly from the Selections tab.
 * Privacy guarantee: Never exposes team names in the public payload.
 */
function readPublicProblemStatements_(psSheet, selectionsSheet) {
  const psLastRow = psSheet.getLastRow();
  if (psLastRow < 2) {
    return [];
  }

  // Count how many times each PS ID appears in Selections!B:B
  const countsByPsId = {};
  if (selectionsSheet && selectionsSheet.getLastRow() >= 2) {
    const selValues = selectionsSheet
      .getRange(2, 1, selectionsSheet.getLastRow() - 1, SEL_COL.PS_ID)
      .getValues();
    for (let i = 0; i < selValues.length; i++) {
      const team = cleanText_(selValues[i][SEL_COL.TEAM_NAME - 1]);
      const psId = normalizeText_(selValues[i][SEL_COL.PS_ID - 1]);
      if (team && psId) {
        countsByPsId[psId] = (countsByPsId[psId] || 0) + 1;
      }
    }
  }

  const psValues = psSheet
    .getRange(2, 1, psLastRow - 1, PS_COL.MAX_SLOTS)
    .getValues();
  const items = [];

  for (let i = 0; i < psValues.length; i++) {
    const row = psValues[i];
    const psCode = cleanText_(row[PS_COL.PS_ID - 1]);
    if (!psCode) continue;

    const domain = cleanText_(row[PS_COL.DOMAIN - 1]);
    const heading = cleanText_(row[PS_COL.HEADING - 1]);
    const maxSlotsRaw = Number(row[PS_COL.MAX_SLOTS - 1]);
    const maxSlots =
      Number.isFinite(maxSlotsRaw) && maxSlotsRaw > 0
        ? maxSlotsRaw
        : MAX_SLOTS_PER_PS;

    const rawTaken = countsByPsId[normalizeText_(psCode)] || 0;
    const slotsTaken = Math.min(maxSlots, rawTaken);
    const slotsRemaining = Math.max(0, maxSlots - slotsTaken);

    items.push({
      psCode,
      domain,
      heading,
      maxSlots,
      slotsTaken,
      slotsRemaining,
      isFull: slotsRemaining === 0,
    });
  }

  return items;
}

function doGet() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const psSheet = ss.getSheetByName(PS_SHEET_NAME);
    const selectionsSheet = ss.getSheetByName(SELECTIONS_SHEET_NAME);

    if (!psSheet) {
      return jsonResponse_({
        ok: false,
        code: "NOT_INITIALIZED",
        error:
          "ProblemStatements sheet not found. Run setupSustainIQSheet() first.",
      });
    }

    const items = readPublicProblemStatements_(psSheet, selectionsSheet);
    return jsonResponse_({
      ok: true,
      updatedAt: new Date().toISOString(),
      items,
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      code: "READ_ERROR",
      error: err && err.message ? err.message : String(err),
    });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
  } catch (_) {
    return jsonResponse_({
      ok: false,
      code: "LOCK_TIMEOUT",
      error:
        "Portal is busy processing simultaneous requests. Please try again in a moment.",
    });
  }

  try {
    let body = {};
    if (e && e.postData && e.postData.contents) {
      try {
        body = JSON.parse(e.postData.contents);
      } catch (_) {
        body = e.parameter || {};
      }
    } else if (e && e.parameter) {
      body = e.parameter;
    }

    const teamName = cleanText_(body.teamName);
    const psCodeInput = cleanText_(body.psCode);

    if (!teamName || teamName.length < 2 || teamName.length > 80) {
      return jsonResponse_({
        ok: false,
        code: "INVALID_TEAM_NAME",
        error: "Please enter a valid Team Name (2 to 80 characters).",
      });
    }

    if (!psCodeInput) {
      return jsonResponse_({
        ok: false,
        code: "INVALID_PS",
        error: "Please select a valid Problem Statement ID.",
      });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const psSheet = ss.getSheetByName(PS_SHEET_NAME);
    let selectionsSheet = ss.getSheetByName(SELECTIONS_SHEET_NAME);

    if (!psSheet) {
      return jsonResponse_({
        ok: false,
        code: "NOT_INITIALIZED",
        error:
          "ProblemStatements sheet not found. Run setupSustainIQSheet() first.",
      });
    }

    if (!selectionsSheet) {
      selectionsSheet = ss.insertSheet(SELECTIONS_SHEET_NAME);
      selectionsSheet.getRange(1, 1, 1, 2).setValues([["Team Name", "PS ID"]]);
    }

    // 1. Find the canonical PS row in ProblemStatements
    const psLastRow = psSheet.getLastRow();
    if (psLastRow < 2) {
      return jsonResponse_({
        ok: false,
        code: "EMPTY_SHEET",
        error: "No Problem Statements found in spreadsheet.",
      });
    }

    const psValues = psSheet
      .getRange(2, 1, psLastRow - 1, PS_COL.MAX_SLOTS)
      .getValues();
    let matchedPs = null;
    const normalizedInputPs = normalizeText_(psCodeInput);

    for (let i = 0; i < psValues.length; i++) {
      const code = cleanText_(psValues[i][PS_COL.PS_ID - 1]);
      if (normalizeText_(code) === normalizedInputPs) {
        const maxSlotsRaw = Number(psValues[i][PS_COL.MAX_SLOTS - 1]);
        matchedPs = {
          psCode: code,
          domain: cleanText_(psValues[i][PS_COL.DOMAIN - 1]),
          heading: cleanText_(psValues[i][PS_COL.HEADING - 1]),
          maxSlots:
            Number.isFinite(maxSlotsRaw) && maxSlotsRaw > 0
              ? maxSlotsRaw
              : MAX_SLOTS_PER_PS,
        };
        break;
      }
    }

    if (!matchedPs) {
      return jsonResponse_({
        ok: false,
        code: "PS_NOT_FOUND",
        error: `Problem Statement ID "${psCodeInput}" was not found in the spreadsheet.`,
      });
    }

    // 2. Check existing Selections rows:
    //    - Rule 1: One PS per Team
    //    - Rule 2: Max 2 Teams per PS ID
    const normalizedInputTeam = normalizeText_(teamName);
    let currentPsSlotCount = 0;

    const selLastRow = selectionsSheet.getLastRow();
    if (selLastRow >= 2) {
      const selValues = selectionsSheet
        .getRange(2, 1, selLastRow - 1, SEL_COL.PS_ID)
        .getValues();

      for (let i = 0; i < selValues.length; i++) {
        const existingTeam = cleanText_(selValues[i][SEL_COL.TEAM_NAME - 1]);
        const existingPs = cleanText_(selValues[i][SEL_COL.PS_ID - 1]);

        if (
          existingTeam &&
          normalizeText_(existingTeam) === normalizedInputTeam
        ) {
          return jsonResponse_({
            ok: false,
            code: "TEAM_ALREADY_SELECTED",
            error: `Team "${teamName}" has already selected PS ID "${existingPs}". Only one Problem Statement is allowed per team.`,
          });
        }

        if (existingTeam && normalizeText_(existingPs) === normalizedInputPs) {
          currentPsSlotCount += 1;
        }
      }
    }

    if (currentPsSlotCount >= matchedPs.maxSlots) {
      return jsonResponse_({
        ok: false,
        code: "PS_FULL",
        error: `${matchedPs.psCode} is already full (${matchedPs.maxSlots}/${matchedPs.maxSlots} teams). Please pick another Problem Statement.`,
      });
    }

    // 3. Enter ONLY Team Name and PS ID into the Selections sheet
    selectionsSheet.appendRow([teamName, matchedPs.psCode]);
    SpreadsheetApp.flush();

    const now = new Date();
    const updatedItems = readPublicProblemStatements_(psSheet, selectionsSheet);

    return jsonResponse_({
      ok: true,
      updatedAt: now.toISOString(),
      selection: {
        teamName,
        psCode: matchedPs.psCode,
        domain: matchedPs.domain,
        heading: matchedPs.heading,
        assignedSlot: currentPsSlotCount + 1,
        timestamp: formatIstTimestamp_(now),
      },
      items: updatedItems,
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      code: "WRITE_ERROR",
      error: err && err.message ? err.message : String(err),
    });
  } finally {
    lock.releaseLock();
  }
}
