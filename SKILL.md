---
name: hibid-sniper
description: Snipe HiBid auction lots in the user's own signed-in Chrome with one max bid in the last 3 minutes. Use when the user sends a hibid.com lot link with an amount ("<link> 30"), changes a cap, groups lots ("buy only one of these"), or asks for the status, the cost or the result of a HiBid snipe.
---

# HiBid sniper

Bids on HiBid (hibid.com) lots for the user, in their own Chrome (Claude in Chrome extension), where they are signed in. Each lot gets **one max bid equal to the user's cap, placed inside the last 3 minutes**. HiBid then auto-bids up to that max, so the user pays one step above the next-highest bidder.

## Files this skill keeps (in the task folder, e.g. `Code/hibid-sniper/`)

- `snipe-state.json`: one entry per lot (see `templates/snipe-state.example.json`): url, cap, increments, closes, timer id + cron + full prompt, group, registration, result, plus `check_timers` and a `log`. Every timer's full text is saved so it can be re-created after a restart.
- `snipe-plan.md`: a human-readable table of lots (closes, lot, item, seller, cap, group, result) and any user-specific rules.

## When the user sends a link (with an amount)

Do all of this **in the same turn**:

1. **Read the lot page**: lot number ("Lot # :", letters included, e.g. `8619c`; some lots have none), title, seller, high bid, next bid, "Internet Bidding closes at" (tooltip), the **Bid Increments** table (save as `[[top of range, step], ...]`), and the buyer's premium / handling fee.
2. **Watch List**: click the lot's Watch star (`app-watch-unwatch`; text becomes "Unwatch"). Verify by reading the element again; `find`-ref clicks sometimes don't register, a coordinate click on the star does.
3. **Register for the auction now, never at snipe time**: click the Bid button once.
   - A "Confirm Your Bid" dialog = already registered. **Close it with its X. No bid.**
   - A `/pf/auction-registration/...` page = not registered. Click **Next** (keep the saved card; HiBid places a $1 temporary hold), choose **Pickup**, click **Next**, tick **"I agree to the terms and conditions"**, click **Complete registration**. It returns to the lot and opens the bid dialog: close it with X.
   - Only for lots the user asked for. Never add a card or change payment/delivery details. If a deposit, ID or card entry is asked, stop and tell the user. Registration accepts the auctioneer's terms and holds $1 on the card, so get the user's explicit OK for this once before the first time.
4. **Rounding**: count steps up from the next bid. If the cap isn't a step, the max bid is the next step above it (always under cap + one step). Tell the user the rounded max and the all-in cost right away.
5. **Fees**: all-in = (bid × (1 + premium) + per-lot fee) × 1.13 (Ontario HST), plus any card surcharge. Caps are bid amounts before fees.
6. **Timers** (session-only one-shots; avoid minutes :00 and :30):
   - **Snipe**: about 5 minutes before close.
   - **Close re-check**: 20 to 35 minutes before close. If the close moved, replace the snipe timer (5 min before the new close); if under 6 minutes away, snipe now.
   - **12-minute check**: 12 minutes before the day's first snipe: sign-in, close time, registration.
   - **Early check**: 4:13 PM on the closing day, or about 3 hours before the day's first snipe if that's earlier: sign-in and every close that day.
   - Save every timer's id, cron and full prompt in `snipe-state.json`, and add the lot to `snipe-plan.md`.

## When a snipe timer fires

1. Read `snipe-state.json`. Apply the group rule (below). If the lot already has a result, do nothing.
2. **Open `https://hibid.com/account/currentbids` first.** It redirects to the login page if the session expired; a lot page's header doesn't show that. If signed out, sign in with Chrome's saved login **by clicks only**: wait for the Cloudflare box to turn "Success!" by itself (never click it), click Continue, then Log In. **Never type, paste or read the email or password.** Stop and alert the user on any CAPTCHA, code or empty box.
3. Open the lot page and run `scripts/reader.js`. If the close moved more than 5 minutes later, re-schedule and end the turn.
4. Inside the last 3 minutes, run `scripts/step-a-open-dialog.js`, wait about 1 s, run `scripts/step-b-confirm.js` (same CAP, LOT, INC), wait about 2 s, then run the reader (Step C).
   - Expected: status Winning, Your Max = the bid.
   - "Oops... must be X or higher": click Ok, re-read; if the high is still under the cap, run A and B again.
   - Your Max smaller than the bid: the typed value didn't take; open the dialog again and type the bid with real keystrokes.
   - Lot with no lot number: in Step A use `!lot && /<title words>/.test(t)`, in Step B check `Lot # :` followed by nothing plus the title words.
5. **Follow soft-close extensions** (reload about every 30 s) until "Bidding Closed". Stop early if Outbid and the next bid is over the cap: record it as lost on price.
6. About 10 s after close: "Won" or "May Have Won" = win, "Outbid" = lost. Post the result in chat (won/lost, final price, max placed, all-in cost) and send a one-line phone alert. Update the state file.
7. **Timer audit** before ending any turn: compare the timer list with pending lots, re-create missing ones from saved prompts, delete timers for finished lots.

## Groups

- **Win-one groups** ("I only need one of these"): bid on them one at a time, in closing order. Check `won_lot` first; if set, skip the lot. **Never hold live max bids on two lots of one group.** After a win, set `won_lot`, mark later lots skipped, cancel their timers.

## Never

- Bid more than the cap rounded up to the next step, or before the last 3 minutes.
- Bid on a lot the user didn't ask for.
- Type, paste or read passwords; solve CAPTCHAs; click Cloudflare boxes; sign out of anything.
- Add a card or change payment or delivery details.
- Send a browser batch longer than about 100 s (it times out but keeps running in Chrome).
- Restart the chat while timers are pending: session timers die with it. After any restart, re-create every pending timer from `snipe-state.json`.

## Lessons

- Close times move both ways (soft close, and sellers re-scheduling): re-check before each snipe.
- Sign-ins expire between snipes: check early in the day and 12 minutes before the first snipe.
- Registration is per auction, not per account. A lot was lost once because the bid button led to registration at snipe time.
- HiBid gives ties to the earlier max, so place the max early in the 3-minute window.
