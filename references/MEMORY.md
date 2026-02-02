# Health Tracker Skill Memory Addendum

## Skill Summary
- **Repo:** github.com/greenclawdbot/health-tracker-skill (private)
- **Location:** ~/clawd/skills/goc-health-tracker/
- **Evolution:** Replaced old `~/clawd/pee-tracker.md` markdown system (deprecated Jan 2026)
- **Data migrated:** All pee/poop entries from pee-tracker.md migrated to health-tracker.json

## Scripts
- `scripts/log.cjs` - Log health events (pee, poop, water, exercise, sleep, energy, food, location, wake)
- `scripts/query.cjs` - Query health data (today, week, all)
- `scripts/setup_crons.cjs` - Set up 16 health check crons (install, verify, remove)
- `scripts/charts/chart.cjs` - Generate charts (pee, water, all)
- `scripts/init_db.cjs` - Initialize health-tracker.json if missing

## Shortcuts
- **Documentation:** See `references/SHORTCUTS.md`
- **User config:** Also documented in `SOUL.md` for quick reference during conversations

## Data
- **File:** ~/clawd/health-tracker.json
- **Metrics:** pee, poop, water (oz), exercise (min), sleep (hrs), energy (1-10), wake
- **Events:** food, location, conversations (raw message audit trail)

## Commands
- `/log <metric> [value]` - Log health event
- `/query health today|week` - Show summary
- `/health-tracker install-crons|verify-crons|remove-crons` - Manage crons

## Cron Schedule
16 crons: 7am, 7:30, 9am, 9:30, 11am, 11:30, 1pm, 1:30, 3pm, 3:30, 5pm, 5:30, 7pm, 7:30, 9pm, 9:30

## Notes
- Food entries now include raw message for conversation tracking
- Cron setup script uses --cron, --system-event, and --deliver flags
