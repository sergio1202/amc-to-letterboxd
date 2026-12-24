const CONFIG = {
  LB_SHEET: 'Letterboxd_Import',
  FULL_SHEET: 'Full_AMC_History',
  CANCEL_QUERY: '(subject:"Cancelation" OR subject:"Cancellation" OR subject:"Refund") -in:trash -in:spam',
  ORDER_QUERY: '("Your AMC Order Number" OR "Your AMC Entourage Order Number") -in:trash -in:spam'
};

/**
 * Main entry point: fetches emails, parses tickets, and updates both Google Sheet tabs.
 */
function syncAMCToLetterboxd() {
  const canceledConfs = fetchCanceledConfirmations_();
  const rawMessages = fetchAMCOrderMessages_();

  const parsedTickets = [];
  rawMessages.forEach(msg => {
    const tickets = parseAMCOrderHtml_(msg.getBody(), msg.getPlainBody());
    parsedTickets.push(...tickets);
  });

  const stats = writeTicketsToSheets_(parsedTickets, canceledConfs);
  Logger.log(`Sync complete. Added ${stats.lbAdded} to ${CONFIG.LB_SHEET} and ${stats.fullAdded} to ${CONFIG.FULL_SHEET}.`);
}

/**
 * Strips non-digits and leading zeros so "0639285528" and 639285528 always match.
 */
function normalizeId_(id) {
  return String(id || '').replace(/\D/g, '').replace(/^0+/, '');
}


/**
 * Adds a custom "AMC Sync" menu to the Google Sheets toolbar on open.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('AMC Sync')
    .addItem('Sync AMC Emails Now', 'syncAMCToLetterboxd')
    .addToUi();
}
