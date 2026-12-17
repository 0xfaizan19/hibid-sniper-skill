// Reader: run on a HiBid lot page. Read-only; returns lot, status, high bid, Your Max, next bid, time left, close time.
(() => { const q = s => document.querySelector(s); const t = q('main')?.innerText || '';
  const btn = [...document.querySelectorAll('button')].find(b => /^Bid [\d,.]+ CAD$/.test(b.innerText.trim().replace(/\s+/g,' ')) && b.offsetParent !== null);
  const closes = [...document.querySelectorAll('[ngbtooltip],[title],[data-bs-original-title]')].map(e => e.getAttribute('ngbtooltip') || e.getAttribute('title') || e.getAttribute('data-bs-original-title')).find(s => s && /closes at/i.test(s));
  return { lot: (t.match(/Lot # : ([0-9A-Za-z]+)/)||[])[1], now: new Date().toLocaleTimeString('en-CA',{timeZone:'America/Toronto'}),
    status: q('.bid-status')?.innerText.trim(), closed: /Bidding Closed|Internet Bidding has Closed/.test(t),
    high: q('.lot-high-bid')?.innerText.trim(), yourMax: (t.match(/Your Max\s*([\d,.]+)/)||[])[1],
    next: btn ? btn.innerText.trim() : null, left: (t.match(/Time Remaining:\s*([^\n]+)/)||[])[1], closes }; })()
