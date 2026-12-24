/**
 * Deduplicates, updates Upcoming statuses/cancellations, and writes parsed tickets
 * into Letterboxd_Import and Full_AMC_History.
 */
function writeTicketsToSheets_(tickets, canceledConfs) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  const lbSheet = getOrCreateSheet_(ss, CONFIG.LB_SHEET, [
    'Title', 'Year', 'WatchedDate', 'Rewatch', 'Tags', 'Review', 'Confirmation'
  ]);

  const fullSheet = getOrCreateSheet_(ss, CONFIG.FULL_SHEET, [
    'WatchedDate', 'Showtime', 'Title', 'Format', 'Rating', 'Theater',
    'Auditorium', 'Reserved Seats', 'Ticket Details', 'Retail Value',
    'A-List Savings', 'Ticket Total', 'Waived Fee', 'Status',
    'Order Number', 'Confirmation'
  ]);

  const today = new Date();
  today.setHours(23, 59, 59, 999);

  // 1. Update existing Upcoming rows in Full_AMC_History (delete if canceled, flip to Watched if past)
  const existingFullConfs = new Set();
  const fullData = fullSheet.getDataRange().getValues();
  for (let i = fullData.length - 1; i >= 1; i--) {
    const cKey = normalizeId_(fullData[i][15]);
    const currentStatus = String(fullData[i][13] || '').trim();
    if (!cKey) continue;

    if (currentStatus === 'Upcoming') {
      if (canceledConfs.has(cKey)) {
        fullSheet.deleteRow(i + 1);
        continue;
      }
      const rowDate = new Date(fullData[i][0]);
      if (!isNaN(rowDate) && rowDate <= today) {
        fullSheet.getRange(i + 1, 14).setValue('Watched');
      }
    }
    existingFullConfs.add(cKey);
  }

  // 2. Load existing Letterboxd confirmation IDs & watched titles
  const existingLbConfs = new Set();
  const seenTitles = new Set();
  const lbData = lbSheet.getDataRange().getValues();
  for (let i = 1; i < lbData.length; i++) {
    if (lbData[i][0]) seenTitles.add(String(lbData[i][0]).trim().toLowerCase());
    if (lbData[i][6]) existingLbConfs.add(normalizeId_(lbData[i][6]));
  }

  const newLbRows = [];
  const newFullRows = [];

  tickets.forEach(t => {
    const cKey = normalizeId_(t.conf);
    if (!cKey || !t.title || !t.watchedDate) return;

    const isCanceled = canceledConfs.has(cKey);
    const isUpcoming = t.showDateObj > today;
    const status = isCanceled ? 'Canceled' : (isUpcoming ? 'Upcoming' : 'Watched');

    const safeOrderNum = t.orderNum ? `'${t.orderNum}` : '';
    const safeConf = `'${t.conf}`;

    // Full history gets all non-canceled tickets (including Upcoming)
    if (!isCanceled && !existingFullConfs.has(cKey)) {
      existingFullConfs.add(cKey);
      newFullRows.push([
        t.watchedDate, t.showtime, t.title, t.format, t.rating, t.theater,
        t.auditorium, t.seats, t.ticketDesc, t.retailValue, t.alistSavings,
        t.ticketTotal, t.waivedFee, status, safeOrderNum, safeConf
      ]);
    }

    // Letterboxd import gets only past watched tickets
    if (!isCanceled && !isUpcoming && !existingLbConfs.has(cKey)) {
      const cleanTitle = t.title === 'Avengers Endgame: Encore' ? 'Avengers: Endgame' : t.title;
      const year = cleanTitle === 'Avengers: Endgame' ? 2019 : t.showDateObj.getFullYear();
      const isRewatch = seenTitles.has(cleanTitle.toLowerCase()) ? 'true' : 'false';

      seenTitles.add(cleanTitle.toLowerCase());
      existingLbConfs.add(cKey);

      const formatNote = t.format && t.format !== 'Standard' ? ` in ${t.format}` : '';
      newLbRows.push([
        cleanTitle,
        year,
        t.watchedDate,
        isRewatch,
        'theater',
        `Watched at ${t.theater}${formatNote} (${t.showtime})`,
        safeConf
      ]);
    }
  });

  if (newLbRows.length > 0) {
    lbSheet.getRange(lbSheet.getLastRow() + 1, 1, newLbRows.length, 7).setValues(newLbRows);
    lbSheet.getRange(2, 1, lbSheet.getLastRow() - 1, 7).sort({ column: 3, ascending: false });
  }

  if (newFullRows.length > 0) {
    fullSheet.getRange(fullSheet.getLastRow() + 1, 1, newFullRows.length, 16).setValues(newFullRows);
    fullSheet.getRange(2, 1, fullSheet.getLastRow() - 1, 16).sort({ column: 1, ascending: false });
  }

  return { lbAdded: newLbRows.length, fullAdded: newFullRows.length };
}

/**
 * Helper to fetch a tab by name or create it with frozen header row.
 */
function getOrCreateSheet_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  }
  return sheet;
}
