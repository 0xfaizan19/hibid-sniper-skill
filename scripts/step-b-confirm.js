// Step B: run about 1 s after Step A with the same CAP, LOT, INC. Re-derives the bid from the dialog's own minimum,
// confirms only if the lot matches, the bid stays under CAP + one step, and the value took in the input; otherwise closes the dialog.
await (async () => {
  const CAP = 0.00 /* SET */, LOT = 'SET' /* e.g. '81' or '8619c' */, INC = [/* [top, step], ... */];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const step = v => (INC.find(([top]) => v <= top + 1e-9) || INC[INC.length - 1])[1];
  const modal = document.querySelector('ngb-modal-window') || document.querySelector('.modal.show');
  if (!modal) return { confirmed: false, why: 'no dialog' };
  const text = modal.innerText.replace(/\s+/g,' ');
  const close = () => { const x = modal.querySelector('button.close, button[aria-label="Close"], .btn-close'); if (x) x.click(); };
  const lotOk = new RegExp('Lot # : ' + LOT + '(?![0-9A-Za-z])').test(text);
  const min = parseFloat(((text.match(/Min = ([\d,.]+) CAD/)||[])[1] || 'NaN').replace(/,/g,''));
  let bid = min; while (bid < CAP - 1e-9) bid = Math.round((bid + step(bid)) * 100) / 100;
  const roundOk = bid < CAP + step(CAP) - 1e-9;
  const inp = modal.querySelector('input');
  const btn = [...modal.querySelectorAll('button')].find(b => b.innerText.trim() === 'Confirm Bid');
  if (!lotOk || !inp || !btn || !(min > 0) || !roundOk) { close(); return { confirmed: false, why: 'lot, minimum or step check failed', lotOk, min, bid, text: text.slice(0,160) }; }
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  setter.call(inp, bid.toFixed(2));
  inp.dispatchEvent(new Event('input', { bubbles: true }));
  inp.dispatchEvent(new Event('change', { bubbles: true }));
  await sleep(400);
  if (Math.abs(parseFloat(inp.value) - bid) > 0.001 || !/ng-dirty/.test(inp.className)) { close(); return { confirmed: false, why: 'value did not take', val: inp.value, cls: inp.className }; }
  btn.click();
  return { confirmed: true, min, bid, val: inp.value, text: text.slice(0,160) };
})()
