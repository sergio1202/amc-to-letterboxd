# AMC Theatres to Letterboxd Sync (Google Apps Script)

Automatically syncs your **AMC Theatres** and **AMC Stubs A-List** order confirmation emails from Gmail into a Google Sheet—filtering out canceled reservations, detecting premium formats (**Dolby Cinema**, **IMAX**, **RealD 3D**), tracking rewatches, and maintaining both a **Letterboxd-ready CSV** tab and a **full receipt & savings ledger**.

Because neither AMC nor Letterboxd offers a public personal API for watch-history syncing, this script uses your Gmail inbox as the source of truth.

---

## Features

* **One-Click Menu & Automated Sync (`Main.js`):** Adds a custom **AMC Sync → Sync AMC Emails Now** button directly to your Google Sheets menu bar, and supports scheduled weekly triggers.
* **Automated Email Parsing (`Download.js` & `Parse.js`):**
  * Captures both solo orders (`Your AMC Order Number...`) and group bookings (`Your AMC Entourage Order Number...`).
  * Detects **Dolby Cinema**, **IMAX**, **RealD 3D**, **PRIME**, and **MPAA Ratings** (`G`, `PG`, `PG-13`, `R`) directly from AMC's HTML email badges.
  * Extracts **Theater**, **Showtime**, **Auditorium**, **Reserved Seats**, **Retail Ticket Value**, **A-List Savings**, and **Waived Convenience Fees**.
* **Smart Cancellation & Refund Filtering:**
  * Cross-references `Reservation Cancelation` / `Cancellation` emails by exact Ticket Confirmation `#` so canceled A-List bookings are excluded.
  * Ignores partial guest ticket refunds (`Your Refund Receipt`) on Entourage orders so your own attended A-List screening still logs accurately.
* **Three-Tab Google Sheet Output (`Write.js` & Template):**
  1. **`Summary`**: Dynamic date-range dashboard (`Start Date` / `End Date`) calculating movies watched, unique titles, Dolby Cinema count, net A-List savings, cost per movie, favorite row/auditorium, and theater/monthly breakdowns.
  2. **`Letterboxd_Import`**: Formatted to match [Letterboxd's official CSV import spec](https://letterboxd.com) (`Title`, `Year`, `WatchedDate`, `Rewatch`, `Tags`, `Review`, `Confirmation`). Only includes past, non-canceled screenings.
  3. **`Full_AMC_History`**: Complete receipt ledger including `Upcoming` bookings. Automatically deletes `Upcoming` rows if canceled later, and flips `Upcoming` → `Watched` once the showtime passes.
* **Bulletproof Deduplication:** Normalizes confirmation numbers (preserving leading zeros) so scheduled runs never create duplicate entries.

---

## Project Structure

| File | Purpose |
| :--- | :--- |
| `main.js` | Custom toolbar menu (`onOpen`), entry point (`syncAMCToLetterboxd`), tab config, and ID normalization. |
| `Download.js` | Searches Gmail for AMC order confirmations, Entourage bookings, and cancellation notices. |
| `Parse.js` | Parses HTML email blocks, detects format/rating icons, and extracts pricing and seat metadata. |
| `Write.js` | Manages sheet creation, updates `Upcoming` statuses, deduplicates entries, and sorts chronologically. |
| `AMC_to_Letterboxd_Template.xlsx` | Ready-to-upload spreadsheet template with pre-built `Summary` formulas and headers. |

---

## Setup Instructions

### Step 1: Set Up the Google Sheet
1. Download **`AMC_to_Letterboxd_Template.xlsx`** from this repository.
2. Upload it to your Google Drive, open it, and click **File → Save as Google Sheets**. *(Alternatively, create a blank Google Sheet—`Write.js` will auto-create `Letterboxd_Import` and `Full_AMC_History` on the first run.)*

### Step 2: Add the Apps Script Code

#### Option A: Copy-Paste in Browser (No CLI Required)
1. In your Google Sheet, click **Extensions → Apps Script**.
2. Create four script files (`main.gs`, `Download.gs`, `Parse.gs`, `Write.gs`) using the **`+`** button next to **Files**, paste in the code from this repo, and delete any unused `Code.gs` boilerplate.
3. Click **Save** and reload your Google Sheet.

#### Option B: Deploy via `clasp`
```bash
git clone https://github.com<your-username>/amc-to-letterboxd.git
cd amc-to-letterboxd
clasp login
clasp clone <YOUR_SHEET_SCRIPT_ID>
clasp push
```

### Step 3: Run Your First Sync
1. Reload your Google Sheet—a new **AMC Sync** menu will appear next to **Help**.
2. Click **AMC Sync → Sync AMC Emails Now** and approve the Gmail/Sheets permissions when prompted.
3. On the **`Summary`** tab, adjust **`B2` (`Start Date`)**, **`B3` (`End Date`)**, and **`B12` (`A-List Dues Paid`)** to match your membership period.

---

## Automate with a Weekly Trigger

1. Open **Extensions → Apps Script** and click **Triggers** (alarm clock icon in the left sidebar).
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

## Limitations & Notes

* **Gmail Retention:** Only parses orders still present in your Gmail archive (`-in:trash -in:spam`). Third-party bookings (Fandango/Atom) or box-office purchases without an AMC confirmation email can be added manually to `Letterboxd_Import` using a custom ID like `MANUAL-001` in the `Confirmation` column.
* **Format & Rating Badges:** AMC embeds format and MPAA rating icons as hosted images inside HTML receipts. If a newer email template uses a different asset hash, inspect the `<img>` URL in the email source and add its hash to `detectBadges_()` in `Parse.js`.
