# AMC Theatres to Letterboxd Sync

A Google Apps Script that reads your AMC order emails in Gmail and builds a Letterboxd-ready CSV tab, a full receipt ledger, and a date-range Wrapped dashboard.

## What It Does
* **One-Click Sync:** Adds an **AMC Sync → Sync AMC Emails Now** menu item inside Google Sheets.
* **Minimal Permissions:** Locked to read-only Gmail (`gmail.readonly`) and the active spreadsheet (`spreadsheets.currentonly`).
* **Smart Parsing:** Extracts solo and Entourage bookings, premium formats (Dolby Cinema, IMAX, RealD 3D), MPAA ratings, seats, retail prices, and waived fees while filtering out canceled tickets and partial guest refunds.
* **Three Tabs:** `Summary` (custom date-range dashboard), `Letterboxd_Import` (CSV bulk-upload tab), and `Full_AMC_History` (complete ledger that flips `Upcoming` rows to `Watched` after showtime).

## Quick Setup
1. **Make a Copy:** Open [this Google Sheet template](https://google.com) and click **Make a copy** (this copies both the sheet and the bound script).
2. **Authorize & Sync:** Reload your copy, click **AMC Sync → Sync AMC Emails Now**, click **Advanced → Go to AMC LeterboxD synch (unsafe)** on Google's personal-script warning, and approve the read-only permissions.
3. **Customize Summary:** On the `Summary` tab, adjust `B2` (Start Date), `B3` (End Date), and `B12` (A-List dues paid for that period).
4. **Optional Weekly Trigger:** Open **Extensions → Apps Script → Triggers → + Add Trigger** and schedule `syncAMCToLetterboxd` on a weekly timer.
5. **Export to Letterboxd:** Download `Letterboxd_Import` via **File → Download → Comma Separated Values (.csv)** and upload it at [https://letterboxd.com](https://letterboxd.com).
