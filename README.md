# Health Tracker Skill

Log and query daily health metrics with timestamps.

## Quick Start

```bash
# Log health events
node ~/clawd/skills/goc-health-tracker/scripts/log.cjs pee
node ~/clawd/skills/goc-health-tracker/scripts/log.cjs water 24
node ~/clawd/skills/goc-health-tracker/scripts/log.cjs exercise 30
node ~/clawd/skills/goc-health-tracker/scripts/log.cjs sleep 7.5
node ~/clawd/skills/goc-health-tracker/scripts/log.cjs energy 7
node ~/clawd/skills/goc-health-tracker/scripts/log.cjs wake

# Query data
node ~/clawd/skills/goc-health-tracker/scripts/query.cjs today
node ~/clawd/skills/goc-health-tracker/scripts/query.cjs week

# Generate charts
node ~/clawd/skills/goc-health-tracker/scripts/charts/chart.cjs water
```

## Metrics

| Metric | Unit | Example |
|--------|------|---------|
| pee | count | `/log pee` |
| poop | count | `/log poop` |
| water | oz | `/log water 24` |
| exercise | minutes | `/log exercise 30` |
| sleep | hours | `/log sleep 7.5` |
| wake | timestamp | `/log wake` |
| energy | 1-10 | `/log energy 7` |

## Data Location

All data stored in `~/clawd/health-tracker.json`

## Discord Commands

- `/log <metric> [value]` - Log health event
- `/query health today` - Today's summary
- `/query health week` - Weekly stats
- `/chart <metric>` - Generate chart image

## Requirements

- Node.js 18+
- Discord server with Clawdbot

## License

MIT
