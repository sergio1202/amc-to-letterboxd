# AMC Receipt Importer & Letterboxd Export

See how much you saved with AMC A-List and turn your AMC confirmation emails into a Letterboxd diary. This Google Sheets template uses Apps Script to find receipts in Gmail, track theater visits, and calculate monthly savings.

**[Make a copy in Google Sheets](https://docs.google.com/spreadsheets/d/10cc4ke_tM2ei3fevS1rBuyOyk9_Ah3emP7yOe3cQGTU/copy?gid=607247103#gid=607247103)** · [Review the source](https://github.com/sergio1202/amc-to-letterboxd)

<!--
![AMC dashboard showing theater visits, monthly movie counts, and net A-List savings](docs/images/dashboard.png)
-->

## Get started

1. Open the template above. Choose **View Apps Script file** to inspect the code or **Make a copy** to copy the spreadsheet and its script into your Google Drive.
2. Open your copy and wait for the **AMC Sync** menu. Reload the sheet if the menu hasn't appeared.
3. Choose **AMC Sync → Sync Full History**. Review the [permissions](#permissions-and-privacy) before authorizing the script. The first import can take several minutes. Wait for it to finish before starting another sync.
4. On **Summary**, fill in the three cyan cells below. The example dues are a placeholder.

| Cell | What to enter |
| --- | --- |
| B2 | Start date |
| B3 | End date |
| E2 | Total A-List dues paid over the selected period, including any applicable taxes |

<!--
![AMC Sync menu showing the three import options](docs/images/sync-menu.png)
-->

## Permissions and privacy

Google may display **Google hasn't verified this app** during setup. Check the project name and inspect the script in your copy under **Extensions → Apps Script**. Continue only if you trust the code and are comfortable with both permissions.

| Permission | What it allows |
| --- | --- |
| Gmail (`gmail.readonly`) | Read messages and settings across your mailbox. The script searches for AMC orders, cancellations, and refunds. Google grants read access beyond those search results. |
| Sheets (`spreadsheets.currentonly`) | Read and update the spreadsheet where the script is installed. |

Keep your copy private. The history includes theater locations, seats, order numbers, and confirmations. You choose when to export a CSV and upload it to Letterboxd.

## Choose a sync

| AMC Sync menu item | When to use it |
| --- | --- |
| **Sync Recent (Last 14 Days)** | Catch up on new orders and cancellations. Recommended for weekly updates. |
| **Sync Selected Date Range** | Search for receipts received during the dates in Summary B2–B3. |
| **Sync Full History** | Search without a date filter for your first import or a broader refresh. |

**Email dates and screening dates can differ.** If you bought a January ticket in December, include December in your receipt search. Then set the dashboard to January to see the screening.

Each Gmail search currently retrieves up to 250 threads. If older orders are missing, sync smaller date ranges and compare the results with your receipts.

### Schedule weekly updates

Open **Extensions → Apps Script → Triggers → Add Trigger**. Select `syncAMCRecent`, choose **Time-driven → Week timer**, pick a day and time, and save. If you go more than 14 days between runs, use a selected date range to fill the gap.

## Read your results

- **Summary** shows movie counts, repeat visits, favorite theaters, and effective cost per movie. Gross value includes A-List ticket savings and waived fees. Net savings subtracts your dues, split equally across all calendar months in the range, including partial months and months with no visits.
- **Full_AMC_History** lists reservations, formats, ratings, seats, prices, fees, and booking details. The script checks for cancellations and distinguishes partial guest refunds on Entourage orders. Review the inferred watched status before exporting.
- **Letterboxd_Import** contains the viewing history for your CSV. Check dates, titles, and rewatches before uploading.

## Export to Letterboxd

1. Select the **Letterboxd_Import** tab.
2. Choose **File → Download → Comma Separated Values (.csv)**.
3. Upload the CSV on [Letterboxd’s import page](https://letterboxd.com/settings/data/) and review the film matches before confirming.

## Alternative setup from GitHub

1. Download or clone [this repository](https://github.com/sergio1202/amc-to-letterboxd).
2. Upload the included `.xlsx` template to Google Drive. Open it and choose **File → Save as Google Sheets**.
3. Open **Extensions → Apps Script**. Copy each repository file into the matching Apps Script file.

   | Repository | Apps Script |
   | --- | --- |
   | main.js | main.gs |
   | Download.js | Download.gs |
   | Parse.js | Parse.gs |
   | Write.js | Write.gs |

4. In **Project Settings**, enable **Show "appsscript.json" manifest file in editor**. Replace the manifest contents with the repository’s `appsscript.json`.
5. Save, reload the spreadsheet, and follow the first sync instructions above.
