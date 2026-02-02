---
name: health-tracker
description: Log and query health metrics (pee, poop, water, exercise, sleep, energy) with timestamps. Use when: /log pee, /log poop, /log water 24, /log exercise 30, /query health today, and daily check-in cron jobs. Commands: /log <metric> [value], /query health [today|week], and cron management commands.
---

# Health Tracker Skill

## Quick Start

See [SHORTCUTS.md](references/SHORTCUTS.md) for natural language shortcut mappings (e.g., "P", "W 24", "Gym 30").

## Commands

### Log Health Metrics

| Command | Example | Description |
|---------|---------|-------------|
| `/log pee` | `/log pee` | Log pee event with timestamp |
| `/log poop` | `/log poop` | Log poop event with timestamp |
| `/log water <oz>` | `/log water 24` | Log water in ounces |
| `/log exercise <min>` | `/log exercise 30` | Log exercise in minutes |
| `/log sleep <hours>` | `/log sleep 7.5` | Log sleep in hours |
| `/log energy <1-10>` | `/log energy 7` | Log energy level (1-10) |
| `/log food <item>` | `/log food "coffee"` | Log food item |
| `/log location <place>` | `/log location work` | Log location change |
| `/log wake` | `/log wake` | Log wake time |

### Query Health Data

| Command | Example | Description |
|---------|---------|-------------|
| `/query health today` | `/query health today` | Show today's summary |
| `/query health week` | `/query health week` | Show weekly stats |

### Cron Management

| Command | Example | Description |
|---------|---------|-------------|
| `/health-tracker install-crons` | `/health-tracker install-crons` | Set up all 16 health check crons |
| `/health-tracker verify-crons` | `/health-tracker verify-crons` | List configured crons and next run times |
| `/health-tracker remove-crons` | `/health-tracker remove-crons` | Delete all health check crons |

## Data File

Health data is stored in `~/clawd/health-tracker.json`:

```json
{
  "metrics": {
    "pee": { "entries": [{"timestamp": "ISO-DATE"}] },
    "poop": { "entries": [{"timestamp": "ISO-DATE"}] },
    "water": { "entries": [{"timestamp": "ISO-DATE", "value": 24}] },
    "exercise": { "entries": [{"timestamp": "ISO-DATE", "value": 30}] },
    "sleep": { "entries": [{"timestamp": "ISO-DATE", "value": 7.5}] },
    "energy": { "entries": [{"timestamp": "ISO-DATE", "value": 7}] },
    "wake": { "entries": [{"timestamp": "ISO-DATE"}] }
  },
  "events": {
    "food": { "entries": [{"timestamp": "...", "item": "..."}] },
    "location": { "entries": [{"timestamp": "...", "location": "..."}] }
  },
  "goals": { "water": 64, "pee": 6, "poop": 1, "sleep": 7.5, "exercise": 30 }
}
```

## Scripts (JavaScript/Node.js)

- `scripts/log.cjs` - Log health events (pee, poop, water, etc.)
- `scripts/query.cjs` - Query health data (today, week, all)
- `scripts/init_db.cjs` - Initialize health-tracker.json if missing
- `scripts/charts/chart.cjs` - Generate charts (pee, water, all)
- `scripts/setup_crons.cjs` - Set up all health check crons

## Chart Commands

| Command | Description |
|---------|-------------|
| `node scripts/charts/chart.cjs pee` | Bar chart of pee events over 14 days |
| `node scripts/charts/chart.cjs water` | Bar chart of water intake with goal line |
| `node scripts/charts/chart.cjs all` | Radar chart: Today vs Goals |

Charts are saved to `~/clawd/health-chart.png` and can be sent to Discord.

## Cron Schedule

| Time | Check |
|------|-------|
| 7:00 AM | 🌅 Morning Check-in |
| 7:30 AM | 🔍 Morning Analysis |
| 9:00 AM | ☀️ Midday Check |
| 9:30 AM | 🔍 Midday Analysis |
| 11:00 AM | 💧 Hydration Check |
| 11:30 AM | 🔍 Late Morning Analysis |
| 1:00 PM | 🌞 Afternoon Check |
| 1:30 PM | 🔍 Afternoon Analysis |
| 3:00 PM | 🏋️ Activity Check |
| 3:30 PM | 🔍 Mid-Afternoon Analysis |
| 5:00 PM | 🌅 Evening Check |
| 5:30 PM | 🔍 Evening Analysis |
| 7:00 PM | 🌙 Dinner Check |
| 7:30 PM | 🔍 Night Analysis |
| 9:00 PM | 😴 Sleep Prep |
| 9:30 PM | 🔍 Pre-Sleep Analysis |

## Requirements

- Node.js 18+
- Clawdbot Gateway running
- Discord server with Clawdbot

## License

MIT
