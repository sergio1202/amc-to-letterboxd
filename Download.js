/**
 * Searches Gmail for full AMC reservation cancellations (ignoring partial guest ticket refunds on Entourage orders).
 */
function fetchCanceledConfirmations_(dateFilter = '') {
  const canceledConfs = new Set();
  const threads = GmailApp.search(
    `${CONFIG.CANCEL_QUERY} ${dateFilter}`.trim(), 0, 250
  ); 

  threads.forEach(thread => {
    thread.getMessages().forEach(msg => {
      if (!/amctheatres\.com/i.test(msg.getFrom())) return;

      const subject = msg.getSubject();
      const cleanText = msg.getPlainBody()
        .replace(/https?:\/\/\S+/g, '')
        .replace(/&[a-z#0-9]+;/gi, ' ');

      // 1. Explicit A-List / Ticket Cancelation emails always cancel the reservation
      if (/cancelation|cancellation/i.test(subject)) {
        const matches = cleanText.match(/Confirmation\s*#:\s*(\d{8,12})/gi) || [];
        matches.forEach(m => {
          const num = normalizeId_(m);
          if (num) canceledConfs.add(num);
        });
        return;
      }

      // 2. For "Your Refund Receipt" emails, skip partial guest refunds on A-List Entourage orders
      // (Partial guest refunds show "1 Adult; $16.99" refunded while the $0.00 A-List ticket remains active)
      if (/refund receipt/i.test(subject)) {
        const isZeroDollarRefund = /Total Amount Refunded:\s*\$0\.00/i.test(cleanText);
        if (isZeroDollarRefund) {
          const matches = cleanText.match(/Confirmation\s*#:\s*(\d{8,12})/gi) || [];
          matches.forEach(m => {
            const num = normalizeId_(m);
            if (num) canceledConfs.add(num);
          });
        }
      }
    });
  });

  return canceledConfs;
}

/**
 * Searches Gmail for AMC standard & Entourage order confirmation emails, returned oldest-first.
 */
function fetchAMCOrderMessages_(dateFilter = '') {
  const threads = GmailApp.search(
    `${CONFIG.ORDER_QUERY} ${dateFilter}`.trim(), 0, 250
  );
  const messages = [];
  
  threads.reverse().forEach(thread => {
    thread.getMessages().forEach(msg => {
      if (/amctheatres\.com/i.test(msg.getFrom())) {
        messages.push(msg);
      }
    });
  });

  return messages;
}
