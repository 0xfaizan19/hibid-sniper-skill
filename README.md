# hibid-sniper (Claude Code skill)

A Claude Code skill that snipes [HiBid](https://hibid.com) auction lots in your own signed-in Chrome (via the Claude in Chrome extension): one max bid equal to your cap, placed in the last 3 minutes.

- `SKILL.md`: the workflow (adding lots, watch list, auction registration, bid-step rounding, fees, timers, sniping, win-one groups, safety rules).
- `scripts/`: the page scripts (reader, Step A open dialog, Step B confirm).
- `templates/snipe-state.example.json`: the state file shape.

Install: copy or symlink this folder to `~/.claude/skills/hibid-sniper`.

Safety: it never types or reads passwords, never solves CAPTCHAs, never bids above the cap rounded up to one step, and never bids before the last 3 minutes. Timers are session-only, so keep the chat open while snipes are pending.
