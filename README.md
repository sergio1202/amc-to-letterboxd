# AMC Theatres to Letterboxd Sync (Google Apps Script)

Automatically syncs your **AMC Theatres** and **AMC Stubs A-List** order confirmation emails from Gmail into a Google Sheet—filtering out canceled reservations, detecting premium formats (**Dolby Cinema**, **IMAX**, **RealD 3D**), tracking rewatches, and maintaining both a **Letterboxd-ready CSV** tab and a **full receipt & savings ledger**.

Because neither AMC nor Letterboxd offers a public personal API for watch-history syncing, this script uses your Gmail inbox as the source of truth.

---

## Features

* **Automated Email Parsing (`Download.gs` & `Parse.gs`):**
  * Captures both solo orders (`Your AMC Order Number...`) and group bookings (`Your AMC Entourage Order Number...`).
  * Detects **Dolby Cinema**, **IMAX**, **RealD 3D**, **PRIME**, and **MPAA Ratings** (`G`, `PG`, `PG-13`, `R`) directly from AMC's HTML email badges.
  * Extracts **Theater**, **Showtime**, **Auditorium**, **Reserved Seats**, **Retail Ticket Value**, **A-List Savings**, and **Waived Convenience Fees**.
* **Smart Cancellation & Refund Filtering:**
  * Cross-references `Reservation Cancelation` / `Cancellation` emails by exact Ticket Confirmation `#` so canceled A-List bookings are excluded.
  * Ignores partial guest ticket refunds (`Your Refund Receipt`) on Entourage orders so your own attended A-List screening still logs accurately.
* **Two-Tab Google Sheet Output (`Write.gs`):**
  1. **`Letterboxd_Import`**: Formatted to match [Letterboxd's official CSV import spec](https://letterboxd.com) (`Title`, `Year`, `WatchedDate`, `Rewatch`, `Tags`, `Review`, `Confirmation`). Only includes past, non-canceled screenings.
  2. **`Full_AMC_History`**: Complete receipt ledger including `Upcoming` bookings. Automatically deletes `Upcoming` rows if canceled later, and flips `Upcoming` → `Watched` once the showtime passes.
* **Bulletproof Deduplication:** Normalizes confirmation numbers (preserving leading zeros) so scheduled weekly runs never create duplicate entries.

---

## Project Structure

| File | Purpose |
| :--- | :--- |
| `Main.gs` | Entry point (`syncAMCToLetterboxd`), sheet tab configuration, and ID normalization helper. |
| `Download.gs` | Searches Gmail for AMC order confirmations, Entourage bookings, and cancellation notices. |
| `Parse.gs` | Parses HTML email blocks, detects format/rating icons, and extracts pricing and seat metadata. |
| `Write.gs` | Manages sheet creation, updates `Upcoming` statuses, deduplicates entries, and sorts chronologically. |

---

## Setup Instructions

### Option A: Manual Setup in Google Sheets (No CLI Required)
1. Create a new **Google Sheet** (e.g., `AMC to Letterboxd Sync`).
2. Open **Extensions → Apps Script**.
3. Create four script files (`Main.gs`, `Download.gs`, `Parse.gs`, `Write.gs`) using the **`+`** button next to **Files**, and paste in the corresponding code. Delete any unused `Code.gs` boilerplate.
4. Click **Save**, select `syncAMCToLetterboxd` in the top toolbar, and click **Run** (approve the Gmail and Google Sheets permissions when prompted).

### Option B: Deploy via `clasp`
```bash
git clone https://github.com<your-username>/amc-to-letterboxd.git
cd amc-to-letterboxd
clasp login
clasp create --type sheets --title "AMC to Letterboxd Sync"
clasp push
```

---

## Automate with a Weekly Trigger

1. In the Apps Script editor, click **Triggers** (alarm clock icon in the left sidebar).
2. Click **+ Add Trigger** (bottom right).
3. Configure the trigger:
   * **Function to run:** `syncAMCToLetterboxd`
   * **Event source:** `Time-driven`
   * **Type of time-based trigger:** `Week timer` (or `Day timer`)
4. Click **Save**.

---

## Importing into Letterboxd

1. Open the **`Letterboxd_Import`** tab in your Google Sheet.
2. Click **File → Download → Comma Separated Values (.csv)**.
3. Go to [https://letterboxd.com](https://letterboxd.com) on a desktop browser and upload the `.csv` file.
4. Review the matched films on the preview screen and click **Import films**. *(Letterboxd ignores the extra `Confirmation` column and automatically skips diary entries already logged on those dates.)*

---

## Optional: DIY "AMC Wrapped" Dashboard Tab

Create a third tab named **`2026_Wrapped`** (adjust the year as needed) and paste these formulas to build a live stats dashboard from `Full_AMC_History`:

### Headline Stats (`A1:B10`)
* **Movies Watched (`B2`):** `=COUNTIFS(Full_AMC_History!A:A, ">=2026-01-01", Full_AMC_History!A:A, "<=2026-12-31", Full_AMC_History!N:N, "Watched")`
* **Unique Titles (`B3`):** `=COUNTA(UNIQUE(FILTER(Full_AMC_History!C:C, YEAR(Full_AMC_History!A:A)=2026, Full_AMC_History!N:N="Watched")))`
* **Dolby Cinema Screenings (`B4`):** `=COUNTIFS(Full_AMC_History!A:A, ">=2026-01-01", Full_AMC_History!A:A, "<=2026-12-31", Full_AMC_History!N:N, "Watched", Full_AMC_History!D:D, "Dolby Cinema")`
* **A-List Ticket Value Saved (`B5`):** `=-SUMIFS(Full_AMC_History!K:K, Full_AMC_History!A:A, ">=2026-01-01", Full_AMC_History!A:A, "<=2026-12-31", Full_AMC_History!N:N, "Watched")`
* **Waived Convenience Fees (`B6`):** `=SUMIFS(Full_AMC_History!M:M, Full_AMC_History!A:A, ">=2026-01-01", Full_AMC_History!A:A, "<=2026-12-31", Full_AMC_History!N:N, "Watched")`
* **Gross A-List Value (`B7`):** `=B5+B6`
* **Annual A-List Dues (`B8`):** Enter your total subscription spend for the year (e.g., `=345.88`)
* **True Net Savings (`B9`):** `=B7-B8`
* **Effective Cost Per Movie (`B10`):** `=B8/B2`

### Signature Habits (`B13:B17`)
* **Top Theater (`B13`):** `=INDEX(QUERY(FILTER(Full_AMC_History!F:F, YEAR(Full_AMC_History!A:A)=2026, Full_AMC_History!N:N="Watched"), "SELECT Col1, COUNT(Col1) GROUP BY Col1 ORDER BY COUNT(Col1) DESC LIMIT 1 LABEL Col1 '', COUNT(Col1) ''", 0), 1, 1)`
* **Favorite Auditorium (`B14`):** `="Auditorium " & INDEX(QUERY(ARRAYFORMULA(TO_TEXT(FILTER(Full_AMC_History!G:G, YEAR(Full_AMC_History!A:A)=2026, Full_AMC_History!N:N="Watched", Full_AMC_History!G:G<>""))), "SELECT Col1, COUNT(Col1) GROUP BY Col1 ORDER BY COUNT(Col1) DESC LIMIT 1 LABEL Col1 '', COUNT(Col1) ''", 0), 1, 1)`
* **Most Booked Seat (`B15`):** `=INDEX(QUERY(FILTER(Full_AMC_History!H:H, YEAR(Full_AMC_History!A:A)=2026, Full_AMC_History!N:N="Watched", Full_AMC_History!H:H<>""), "SELECT Col1, COUNT(Col1) GROUP BY Col1 ORDER BY COUNT(Col1) DESC LIMIT 1 LABEL Col1 '', COUNT(Col1) ''", 0), 1, 1)`
* **Busiest Month (`B16`):** `=INDEX(QUERY(ARRAYFORMULA(TEXT(FILTER(Full_AMC_History!A:A, YEAR(Full_AMC_History!A:A)=2026, Full_AMC_History!N:N="Watched"), "mmmm")), "SELECT Col1, COUNT(Col1) GROUP BY Col1 ORDER BY COUNT(Col1) DESC LIMIT 1 LABEL Col1 '', COUNT(Col1) ''", 0), 1, 1)`
* **Favorite Day of Week (`B17`):** `=INDEX(QUERY(ARRAYFORMULA(TEXT(FILTER(Full_AMC_History!A:A, YEAR(Full_AMC_History!A:A)=2026, Full_AMC_History!N:N="Watched"), "dddd")), "SELECT Col1, COUNT(Col1) GROUP BY Col1 ORDER BY COUNT(Col1) DESC LIMIT 1 LABEL Col1 '', COUNT(Col1) ''", 0), 1, 1)`

---

## Limitations & Notes

* **Gmail Retention:** Only parses orders still present in your Gmail archive (`-in:trash -in:spam`). Third-party bookings (Fandango/Atom) or box-office purchases without an AMC confirmation email can be added manually to `Letterboxd_Import` using a custom ID like `MANUAL-001` in the `Confirmation` column.
* **Format & Rating Badges:** AMC embeds format and MPAA rating icons as hosted images inside HTML receipts. If a newer email template uses a different asset hash, inspect the `<img>` URL in the email source and add its hash to `detectBadges_()` in `Parse.gs`.
