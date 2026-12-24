/**
 * Extracts full ticket metadata and format/rating badges from an AMC HTML email.
 */
function parseAMCOrderHtml_(htmlBody, plainBody) {
  const orderMatch = plainBody.match(/Order Number:\s*(?:https?:\/\/\S+\s*)?(\d{8,12})/i);
  const orderNum = orderMatch ? orderMatch[1] : '';

  const blocks = htmlBody.split(/Ticket Confirmation#:/i).slice(1);
  const results = [];

  blocks.forEach(block => {
    const confMatch = block.match(/>(\d{8,12})<\/a>/i) || block.replace(/<[^>]+>/g, ' ').match(/\b(\d{8,12})\b/);
    if (!confMatch) return;
    const conf = confMatch[1];

    const { format, rating } = detectBadges_(block);

    const textLines = block
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, '\n')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&#8209;/g, '-')
      .split(/\r?\n/)
      .map(l => l.trim())
      .filter(Boolean);

    let dtMatch = null;
    let dtIdx = -1;
    for (let i = 0; i < Math.min(40, textLines.length); i++) {
      const m = textLines[i].match(/(\d{1,2}:\d{2}\s*[AP]M)\s+(\d{1,2})\/(\d{1,2})\/(\d{4})/i);
      if (m) {
        dtMatch = m;
        dtIdx = i;
        break;
      }
    }
    if (!dtMatch) return;

    let title = '';
    for (let j = dtIdx - 1; j >= 1; j--) {
      if (textLines[j] === conf) continue;
      if (/^(IMAX|Dolby Cinema|RealD 3D|PRIME at AMC|Laser at AMC)$/i.test(textLines[j])) continue;
      title = textLines[j];
      break;
    }

    const theater = textLines[dtIdx + 1] || 'AMC Theatres';
    const showtime = dtMatch[1].toUpperCase();
    const mm = dtMatch[2].padStart(2, '0');
    const dd = dtMatch[3].padStart(2, '0');
    const yyyy = dtMatch[4];
    const showDateObj = new Date(Number(yyyy), Number(mm) - 1, Number(dd));

    const flatText = textLines.join('\n');
    const audMatch = flatText.match(/Auditorium:\s*([^\n]+)/i);
    const seatMatch = flatText.match(/Reserved Seats:\s*([^\n]+)/i);
    const ticketMatch = flatText.match(/Ticket:\s*([^\n]+)/i);
    const savingsMatch = flatText.match(/AMC Stubs A-List Savings:\s*([-$0-9.]+)/i);
    const totalMatch = flatText.match(/Ticket Total:\s*(\$[0-9.]+)/i);
    const feeMatch = flatText.match(/Waived Convenience Fee:\s*(\$[0-9.]+)/i);

    const ticketDesc = ticketMatch ? ticketMatch[1].trim() : '';
    const retailMatch = ticketDesc.match(/(\$[0-9.]+)/);

    results.push({
      orderNum,
      conf,
      title,
      format,
      rating,
      theater,
      showtime,
      watchedDate: `${yyyy}-${mm}-${dd}`,
      showDateObj,
      auditorium: audMatch ? audMatch[1].trim() : '',
      seats: seatMatch ? seatMatch[1].trim() : '',
      ticketDesc,
      retailValue: retailMatch ? retailMatch[1] : '$0.00',
      alistSavings: savingsMatch ? savingsMatch[1].trim() : '$0.00',
      ticketTotal: totalMatch ? totalMatch[1].trim() : '$0.00',
      waivedFee: feeMatch ? feeMatch[1].trim() : '$0.00'
    });
  });

  return results;
}

/**
 * Inspects AMC email badge icons (ignoring posters and QR codes) for Format and Rating.
 */
function detectBadges_(htmlBlock) {
  const imgTags = htmlBlock.match(/<img[^>]+>/gi) || [];
  let format = 'Standard';
  let rating = '';

  imgTags.forEach(tag => {
    const lower = tag.toLowerCase();
    if (lower.includes('cloudinary.com') || lower.includes('/qr/')) return;

    if (lower.includes('01e4c127-0f84-4ac3-ab22-559bd74978e6') || lower.includes('dolby')) {
      format = 'Dolby Cinema';
    } else if (lower.includes('imax')) {
      format = 'IMAX';
    } else if (lower.includes('reald') || lower.includes('real-d') || lower.includes('_3d') || lower.includes('-3d')) {
      format = 'RealD 3D';
    } else if (lower.includes('prime')) {
      format = 'PRIME at AMC';
    } else if (lower.includes('laser')) {
      format = 'Laser at AMC';
    }

    if (lower.includes('77c9d2d5-94a0-4c90-9fa8-72e30a1f805f')) {
      rating = 'PG-13';
    } else if (lower.includes('e10b4e22-df71-4449-9b43-b2c8a42e1929')) {
      rating = 'R';
    } else if (lower.includes('daab4ed1-5971-4c99-80b6-ab86bbed82a2')) {
      rating = 'PG';
    }


    const altMatch = tag.match(/alt=["']([^"']+)["']/i);
    if (altMatch && /^(G|PG|PG-13|PG13|R|NC-17|NR)$/i.test(altMatch[1].trim())) {
      rating = altMatch[1].trim().toUpperCase();
    }
  });

  if (!rating && /ID Required for R-Rated Movies/i.test(htmlBlock)) {
    rating = 'R';
  }

  return { format, rating };
}
