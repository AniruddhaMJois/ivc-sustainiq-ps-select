/**
 * SUSTAIN-IQ 2026 — Problem Statement Selection Google Apps Script
 * -------------------------------------------------------------------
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
const LOG_SHEET_NAME = "SelectionsLog";
const MAX_SLOTS_PER_PS = 2;

// Columns in ProblemStatements (1-indexed)
const COL = {
  PS_CODE: 1,       // A
  DOMAIN: 2,        // B
  HEADING: 3,       // C
  MAX_SLOTS: 4,     // D
  SLOT_1_TEAM: 5,   // E
  SLOT_1_TIME: 6,   // F
  SLOT_2_TEAM: 7,   // G
  SLOT_2_TIME: 8,   // H
  SLOTS_TAKEN: 9,   // I (sheet formula for organizer visibility)
  STATUS: 10,       // J (sheet formula for organizer visibility)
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
 * Run this function ONCE from the Apps Script editor to initialize the tabs and all 41 PS rows.
 * Safe-guarded: will not overwrite existing ProblemStatements rows if already populated.
 */
function setupSustainIQSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  let psSheet = ss.getSheetByName(PS_SHEET_NAME);
  if (!psSheet) {
    psSheet = ss.insertSheet(PS_SHEET_NAME);
  }

  if (psSheet.getLastRow() > 1) {
    throw new Error(
      "ProblemStatements sheet already has data. To prevent accidental data loss, clear it manually before re-running setup."
    );
  }

  psSheet.clear();
  const psHeaders = [
    "PS Code",
    "Domain",
    "PS Heading",
    "Max Slots",
    "Slot 1 Team",
    "Slot 1 Timestamp",
    "Slot 2 Team",
    "Slot 2 Timestamp",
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
      "",
      "",
      "",
      "",
      `=COUNTA(E${rowNum},G${rowNum})`,
      `=IF(I${rowNum}>=D${rowNum},"FULL",IF(I${rowNum}=1,"1/2 LEFT","OPEN"))`,
    ];
  });

  psSheet.getRange(2, 1, rows.length, psHeaders.length).setValues(rows);

  // Format header and columns
  psSheet.setFrozenRows(1);
  psSheet
    .getRange(1, 1, 1, psHeaders.length)
    .setBackground("#143D2B")
    .setFontColor("#FFFFFF")
    .setFontWeight("bold");
  psSheet.setColumnWidth(1, 90);
  psSheet.setColumnWidth(2, 300);
  psSheet.setColumnWidth(3, 460);
  psSheet.setColumnWidth(4, 90);
  psSheet.setColumnWidth(5, 200);
  psSheet.setColumnWidth(6, 170);
  psSheet.setColumnWidth(7, 200);
  psSheet.setColumnWidth(8, 170);
  psSheet.setColumnWidth(9, 100);
  psSheet.setColumnWidth(10, 110);

  let logSheet = ss.getSheetByName(LOG_SHEET_NAME);
  if (!logSheet) {
    logSheet = ss.insertSheet(LOG_SHEET_NAME);
  }
  if (logSheet.getLastRow() === 0) {
    const logHeaders = [
      "Timestamp (IST)",
      "Team Name",
      "PS Code",
      "Domain",
      "PS Heading",
      "Assigned Slot",
    ];
    logSheet.getRange(1, 1, 1, logHeaders.length).setValues([logHeaders]);
    logSheet.setFrozenRows(1);
    logSheet
      .getRange(1, 1, 1, logHeaders.length)
      .setBackground("#143D2B")
      .setFontColor("#FFFFFF")
      .setFontWeight("bold");
    logSheet.setColumnWidth(1, 180);
    logSheet.setColumnWidth(2, 220);
    logSheet.setColumnWidth(3, 100);
    logSheet.setColumnWidth(4, 280);
    logSheet.setColumnWidth(5, 420);
    logSheet.setColumnWidth(6, 120);
  }
}

function normalizeTeamName_(name) {
  return String(name || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function cleanTeamName_(name) {
  return String(name || "")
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
 * Reads all PS rows from ProblemStatements sheet.
 * Privacy guarantee: Never includes team names in the public payload.
 */
function readPublicProblemStatements_(psSheet) {
  const lastRow = psSheet.getLastRow();
  if (lastRow < 2) {
    return [];
  }

  const values = psSheet.getRange(2, 1, lastRow - 1, COL.SLOT_2_TIME).getValues();
  const items = [];

  for (let i = 0; i < values.length; i++) {
    const row = values[i];
    const psCode = String(row[COL.PS_CODE - 1] || "").trim();
    if (!psCode) continue;

    const domain = String(row[COL.DOMAIN - 1] || "").trim();
    const heading = String(row[COL.HEADING - 1] || "").trim();
    const maxSlotsRaw = Number(row[COL.MAX_SLOTS - 1]);
    const maxSlots =
      Number.isFinite(maxSlotsRaw) && maxSlotsRaw > 0 ? maxSlotsRaw : MAX_SLOTS_PER_PS;

    const slot1 = String(row[COL.SLOT_1_TEAM - 1] || "").trim();
    const slot2 = String(row[COL.SLOT_2_TEAM - 1] || "").trim();

    let slotsTaken = 0;
    if (slot1) slotsTaken += 1;
    if (slot2 && maxSlots >= 2) slotsTaken += 1;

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

function doGet(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const psSheet = ss.getSheetByName(PS_SHEET_NAME);
    if (!psSheet) {
      return jsonResponse_({
        ok: false,
        code: "NOT_INITIALIZED",
        error: "ProblemStatements sheet not found. Run setupSustainIQSheet() first.",
      });
    }

    const items = readPublicProblemStatements_(psSheet);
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
    // Wait up to 15 seconds for concurrent submissions to serialize cleanly
    lock.waitLock(15000);
  } catch (lockErr) {
    return jsonResponse_({
      ok: false,
      code: "LOCK_TIMEOUT",
      error: "Portal is busy processing simultaneous requests. Please try again in a moment.",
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

    const teamName = cleanTeamName_(body.teamName);
    const psCodeInput = String(body.psCode || "").trim();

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
        error: "Please select a valid Problem Statement.",
      });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const psSheet = ss.getSheetByName(PS_SHEET_NAME);
    const logSheet = ss.getSheetByName(LOG_SHEET_NAME);

    if (!psSheet) {
      return jsonResponse_({
        ok: false,
        code: "NOT_INITIALIZED",
        error: "ProblemStatements sheet not found. Run setupSustainIQSheet() first.",
      });
    }

    const lastRow = psSheet.getLastRow();
    if (lastRow < 2) {
      return jsonResponse_({
        ok: false,
        code: "EMPTY_SHEET",
        error: "No Problem Statements found in spreadsheet.",
      });
    }

    const values = psSheet.getRange(2, 1, lastRow - 1, COL.SLOT_2_TIME).getValues();
    const normalizedInputTeam = normalizeTeamName_(teamName);

    let targetRowIndex = -1; // 0-based within `values`
    for (let i = 0; i < values.length; i++) {
      const row = values[i];
      const rowPsCode = String(row[COL.PS_CODE - 1] || "").trim();
      const slot1 = normalizeTeamName_(row[COL.SLOT_1_TEAM - 1]);
      const slot2 = normalizeTeamName_(row[COL.SLOT_2_TEAM - 1]);

      if (slot1 === normalizedInputTeam || slot2 === normalizedInputTeam) {
        return jsonResponse_({
          ok: false,
          code: "TEAM_ALREADY_SELECTED",
          error: `Team "${teamName}" has already selected "${rowPsCode} — ${String(row[COL.HEADING - 1] || "").trim()}". Only one Problem Statement is allowed per team.`,
        });
      }

      if (rowPsCode.toLowerCase() === psCodeInput.toLowerCase()) {
        targetRowIndex = i;
      }
    }

    if (targetRowIndex === -1) {
      return jsonResponse_({
        ok: false,
        code: "PS_NOT_FOUND",
        error: `Problem Statement "${psCodeInput}" was not found in the spreadsheet.`,
      });
    }

    const targetRow = values[targetRowIndex];
    const sheetRowNum = targetRowIndex + 2;
    const psCode = String(targetRow[COL.PS_CODE - 1] || "").trim();
    const domain = String(targetRow[COL.DOMAIN - 1] || "").trim();
    const heading = String(targetRow[COL.HEADING - 1] || "").trim();
    const maxSlotsRaw = Number(targetRow[COL.MAX_SLOTS - 1]);
    const maxSlots =
      Number.isFinite(maxSlotsRaw) && maxSlotsRaw > 0 ? maxSlotsRaw : MAX_SLOTS_PER_PS;

    const currentSlot1 = String(targetRow[COL.SLOT_1_TEAM - 1] || "").trim();
    const currentSlot2 = String(targetRow[COL.SLOT_2_TEAM - 1] || "").trim();

    const now = new Date();
    const istTime = formatIstTimestamp_(now);

    let assignedSlot = 0;
    if (!currentSlot1) {
      assignedSlot = 1;
      psSheet.getRange(sheetRowNum, COL.SLOT_1_TEAM).setValue(teamName);
      psSheet.getRange(sheetRowNum, COL.SLOT_1_TIME).setValue(istTime);
    } else if (maxSlots >= 2 && !currentSlot2) {
      assignedSlot = 2;
      psSheet.getRange(sheetRowNum, COL.SLOT_2_TEAM).setValue(teamName);
      psSheet.getRange(sheetRowNum, COL.SLOT_2_TIME).setValue(istTime);
    } else {
      return jsonResponse_({
        ok: false,
        code: "PS_FULL",
        error: `${psCode} ("${heading}") is already full (${maxSlots}/${maxSlots} slots claimed). Please pick another Problem Statement.`,
      });
    }

    if (logSheet) {
      logSheet.appendRow([istTime, teamName, psCode, domain, heading, `Slot ${assignedSlot}`]);
    }

    SpreadsheetApp.flush();

    const updatedItems = readPublicProblemStatements_(psSheet);
    return jsonResponse_({
      ok: true,
      updatedAt: now.toISOString(),
      selection: {
        teamName,
        psCode,
        domain,
        heading,
        assignedSlot,
        timestamp: istTime,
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
