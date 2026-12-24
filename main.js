const CONFIG = {
  LB_SHEET: 'Letterboxd_Import',
  FULL_SHEET: 'Full_AMC_History',
  CANCEL_QUERY: 'from:amctheatres.com (subject:"Cancelation" OR subject:"Cancellation" OR subject:"Refund") -in:trash -in:spam',
  ORDER_QUERY: 'from:amctheatres.com ("Your AMC Order Number" OR "Your AMC Entourage Order Number") -in:trash -in:spam'
};

/**
 * Main entry point: fetches emails, parses tickets, and updates both Google Sheet tabs.
 */
function runAMCSync_(dateFilter, syncType) {
  const startTime = Date.now();
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  ss.toast(
    'Importing AMC receipts. This may take several minutes.',
    'AMC Sync',
    30
  );

  let timer = Date.now();

  const canceledConfs = fetchCanceledConfirmations_(dateFilter);
  Logger.log(`Cancellations: ${canceledConfs.size} (${Date.now() - timer} ms)`);

  timer = Date.now();

  const rawMessages = fetchAMCOrderMessages_(dateFilter);

  Logger.log(`Order messages: ${rawMessages.length} (${Date.now() - timer} ms)`);

  const parsedTickets = [];
  let downloadTime = 0;
  let parseTime = 0;

  rawMessages.forEach(msg => {
    timer = Date.now();

    const htmlBody = msg.getBody();
    const plainBody = msg.getPlainBody();

    downloadTime += Date.now() - timer;
    timer = Date.now();

    const tickets = parseAMCOrderHtml_(htmlBody, plainBody);
    parsedTickets.push(...tickets);

    parseTime += Date.now() - timer;
  });

  Logger.log(`Email body retrieval: ${downloadTime} ms`);
  Logger.log(`Parsing: ${parsedTickets.length} tickets (${parseTime} ms)`);

  timer = Date.now();

  const stats = writeTicketsToSheets_(parsedTickets, canceledConfs);

  Logger.log(`Spreadsheet updates: ${Date.now() - timer} ms`);

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);

  Logger.log(`Sync complete. Added ${stats.lbAdded} to ${CONFIG.LB_SHEET} and ${stats.fullAdded} to ${CONFIG.FULL_SHEET}.`);
  Logger.log(`Total execution time: ${elapsed} seconds`);

  ss.toast(
    `Added ${stats.fullAdded} receipts and ${stats.lbAdded} Letterboxd entries in ${elapsed}s.`,
    'AMC Sync Complete',
    10
  );
}

/**
 * Strips non-digits and leading zeros so "0639285528" and 639285528 always match.
 */
function normalizeId_(id) {
  return String(id || '').replace(/\D/g, '').replace(/^0+/, '');
}

function syncAMCToLetterboxd() {
  runAMCSync_('', 'Full History');
}

function syncAMCRecent() {
  runAMCSync_('newer_than:14d', 'Last 14 Days');
}

function syncAMCSelectedRange() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('Summary');
  const startDate = sheet.getRange('B2').getValue();
  const endDate = sheet.getRange('B3').getValue();
  const tz = ss.getSpreadsheetTimeZone();

  if (!(startDate instanceof Date) ||
    !(endDate instanceof Date) ||
    startDate > endDate) {
    throw new Error('Invalid date range in Summary B2:B3.');
  }

  const endExclusive = new Date(endDate);
  endExclusive.setDate(endExclusive.getDate() + 1);

  const after = Utilities.formatDate(startDate, tz, 'yyyy/MM/dd');
  const before = Utilities.formatDate(endExclusive, tz, 'yyyy/MM/dd');

  runAMCSync_(
    `after:${after} before:${before}`,
    'Selected Date Range'
  );
}

/**
 * Adds a custom "AMC Sync" menu to the Google Sheets toolbar on open.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('AMC Sync')
    .addItem('Sync Recent (Last 14 Days)', 'syncAMCRecent')
    .addItem('Sync Selected Date Range', 'syncAMCSelectedRange')
    .addSeparator()
    .addItem('Sync Full History', 'syncAMCToLetterboxd')
    .addToUi();
}
