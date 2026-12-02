# SUSTAIN-IQ 2026 — Problem Statement Selection Portal

Official Problem Statement Selection Website for **SUSTAIN-IQ 2026** (3–4 December 2026), organized by the **Department of Civil Engineering & Innovators & Visionaries Club (IVC), Vidyavardhaka College of Engineering (VVCE), Mysuru**, in collaboration with **inunity**.

## Features

- **41 Official Challenges across 4 Domains** (`AI 01–11`, `IoT 01–09`, `CE 01–10`, `SI 01–11`) from the SustainIQ 2026 Student Case Study Booklet.
- **Spreadsheet as Single Source of Truth:** Every slot read and write goes through **Google Sheets** via **Google Apps Script** (`apps-script/Code.gs`).
- **2-Field Flow + Explicit Confirmation:** Teams enter only their **Team Name**, pick a Problem Statement, and confirm in a final confirmation dialog before saving.
- **Strict Allocation & Privacy Rules:**
  - **1 PS per Team** (duplicate team names are blocked atomically on the sheet).
  - **Max 2 Teams per PS** (`LockService.getScriptLock()` prevents concurrent race conditions on the last slot).
  - **Privacy-Safe Public Display:** Cards display only remaining slot counts (`2/2 Slots Available`, `1/2 Slot Left`, `2/2 Full — Unavailable`) without exposing claimed team names publicly.
  - **Near Real-Time Sync:** Polls the spreadsheet every 4 seconds and refreshes immediately after submission or manual sync.

---

## 1. Google Sheets & Apps Script Setup

1. Create a new Google Sheet (e.g., `SUSTAINIQ 2026 PS Allocations`).
2. Click **Extensions → Apps Script**.
3. Copy the entire contents of [`apps-script/Code.gs`](apps-script/Code.gs) and paste it into `Code.gs` in the Apps Script editor, then save (`Ctrl+S`).
4. In the Apps Script toolbar, select **`setupSustainIQSheet`** from the function dropdown and click **Run** (grant permissions when prompted).
   - This automatically creates and formats two tabs:
     - `ProblemStatements`: all 41 PS rows (`PS ID`, `Domain`, `PS Heading`, `Max Slots`, `Slots Taken`, `Status`).
     - `Selections`: **only 2 columns** (`Team Name`, `PS ID`).
5. Click **Deploy → New deployment**:
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Click **Deploy** and copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).

> **Note for Organizers:** To reset or edit a team's selection during the event, edit or delete that team's row directly in the **`Selections`** tab—both the `ProblemStatements` count formulas and the website will reflect the change automatically.

---

## 2. Local Development

```bash
cp .env.example .env.local
# Edit .env.local and paste your Apps Script Web App URL into APPS_SCRIPT_URL

npm install
npm run dev
```

Open `http://localhost:3000`.

---

## 3. Add Logos (Optional)

Drop your logo images into `public/logos/` with these filenames (placeholder badges appear automatically until added):
- `vvce.png`
- `civil.png`
- `sustainiq.png`
- `ivc.png`
- `inunity.png`

---

## 4. Deploy to Vercel

1. Push this repository to GitHub.
2. Import the project in **Vercel**.
3. Under **Settings → Environment Variables**, add:
   - `APPS_SCRIPT_URL` = `<your deployed Google Apps Script Web app URL>`
4. Click **Deploy**.
