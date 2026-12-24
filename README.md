# AMC Theatres to Letterboxd Sync

A Google Apps Script that reads your AMC confirmation emails in Gmail and populates a Letterboxd-ready CSV tab, a full receipt ledger, and a date-range summary dashboard.

## Features
* **One-Click Menu:** Adds **AMC Sync → Sync AMC Emails Now** directly inside Google Sheets.
* **Minimal Permissions:** Restricted to read-only Gmail (`gmail.readonly`) and the active spreadsheet (`spreadsheets.currentonly`).
* **Smart Parsing:** Extracts solo and Entourage orders, premium formats (Dolby Cinema, IMAX, RealD 3D), MPAA ratings, auditoriums, seats, retail prices, and waived fees while filtering out canceled tickets and partial guest refunds.
* **Three Tabs:** `Summary` (date-range dashboard), `Letterboxd_Import` (CSV bulk-upload tab), and `Full_AMC_History` (full ledger that updates `Upcoming` rows to `Watched` after showtime).

## Setup Options

### Option 1: One-Click Google Sheet Copy (Fastest)
1. Open [the pre-wired Google Sheet template](https://docs.google.com/spreadsheets/d/10cc4ke_tM2ei3fevS1rBuyOyk9_Ah3emP7yOe3cQGTU/copy?gid=0&pli=1) and click **Make a copy** (this copies both the spreadsheet and the bound Apps Script).
2. Reload your new sheet, click **AMC Sync → Sync AMC Emails Now**, choose **Advanced → Go to AMC LeterboxD synch (unsafe)** on Google's unverified personal-script prompt, and approve the read-only permissions.

### Option 2: Self-Host from GitHub
If you prefer downloading the files yourself instead of copying a shared Google Sheet:
1. Download the repository ZIP or clone [https://github.com](https://github.com/sergio1202/amc-to-letterboxd).
2. Upload **`AMC to Letterboxd Sync (Template).xlsx`** to Google Drive, open it, and click **File → Save as Google Sheets**.
3. Open **Extensions → Apps Script**, create `main.gs`, `Download.gs`, `Parse.gs`, and `Write.gs` (and enable `appsscript.json` in **Project Settings**), paste the corresponding code from the repo, save, and reload the sheet.

## Usage
1. **Run Sync:** Click **AMC Sync → Sync AMC Emails Now** in the top menu.
2. **Customize Summary:** On the `Summary` tab, update `B2` (Start Date), `B3` (End Date), and `B12` (A-List dues paid for that period).
3. **Optional Weekly Trigger:** Open **Extensions → Apps Script → Triggers → + Add Trigger** and schedule `syncAMCToLetterboxd` on a weekly timer.
4. **Import to Letterboxd:** Open `Letterboxd_Import`, click **File → Download → Comma Separated Values (.csv)**, and upload it at [https://letterboxd.com](https://letterboxd.com/settings/data/).
