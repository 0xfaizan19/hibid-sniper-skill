// Step A: opens the "Confirm Your Bid" dialog, but only inside the last 3 minutes, only while the high bid is below CAP,
// only if the rounded-up bid stays under CAP + one step, and only if Your Max is below the bid. DRY = true never clicks.
// Set CAP (the user's amount, before fees), LOT (exactly as HiBid prints it after "Lot # :") and INC ([[top of range, step], ...]).
(() => {
  const CAP = 0.00 /* SET */, LOT = 'SET' /* e.g. '81' or '8619c' */, INC = [/* [top, step], ... */];
  const DRY = false;  // true = test only, never clicks
  const q = s => document.querySelector(s); const t = q('main')?.innerText || '';
  const num = s => parseFloat(String(s || '').replace(/[^\d.]/g, ''));
  const step = v => (INC.find(([top]) => v <= top + 1e-9) || INC[INC.length - 1])[1];
  const lot = (t.match(/Lot # : ([0-9A-Za-z]+)/)||[])[1];
  const status = q('.bid-status')?.innerText.trim();
  const closed = /Bidding Closed|Internet Bidding has Closed/.test(t);
  const left = (t.match(/Time Remaining:\s*([^\n]+)/)||[])[1] || '';
  const tip = [...document.querySelectorAll('[ngbtooltip],[title],[data-bs-original-title]')].map(e => e.getAttribute('ngbtooltip') || e.getAttribute('title') || e.getAttribute('data-bs-original-title')).find(s => s && /closes at/i.test(s)) || '';
  const m = tip.match(/(\d+)\/(\d+)\/(\d+) (\d+):(\d+):(\d+) (AM|PM)/);
  let realLeft = NaN;
  if (m) { const h = (+m[4] % 12) + (m[7] === 'PM' ? 12 : 0); realLeft = (new Date(+m[3], +m[1]-1, +m[2], h, +m[5], +m[6]) - new Date()) / 1000; }
  const within3 = realLeft > 3 && realLeft <= 175;
  const yourMax = num((t.match(/Your Max\s*([\d,.]+)/)||[])[1]) || 0;
  const high = num(q('.lot-high-bid')?.innerText) || 0;
  const btn = [...document.querySelectorAll('button')].find(b => /^Bid [\d,.]+ CAD$/.test(b.innerText.trim().replace(/\s+/g,' ')) && b.offsetParent !== null);
  const nextAmt = btn ? num(btn.innerText) : NaN;
  let bid = nextAmt; while (bid < CAP - 1e-9) bid = Math.round((bid + step(bid)) * 100) / 100;
  const roundOk = bid < CAP + step(CAP) - 1e-9;
  const go = lot === LOT && !closed && within3 && high < CAP && roundOk && yourMax < bid;
  if (go && !DRY) btn.click();
  return { now: new Date().toLocaleTimeString('en-CA',{timeZone:'America/Toronto'}), lot, status, high, yourMax, next: btn ? btn.innerText.trim() : null, bid, roundOk, realLeft: Math.round(realLeft), left, closed, openedDialog: go && !DRY };
})()
