# Health Tracker Shortcuts Reference

This document contains the shortcut mappings for the health tracker skill. These shortcuts are also documented in `SOUL.md` for quick reference during conversations.

## Shortcuts to Scripts

| User says | Action |
|-----------|--------|
| `P` | Log pee event |
| `POOP` | Log poop event |
| `W 24` or `water 24` | Log water in ounces |
| `E 7` or `energy 7` | Log energy level (1-10) |
| `Gym 30` or `exercise 30` | Log exercise in minutes |
| `S 7` or `sleep 7` | Log sleep in hours |
| `Wake` | Log wake time |
| `L home` or `location home` | Log location |
| Food item | Log food item |

## Query Commands

| User asks | Action |
|-----------|--------|
| `/query health today` | Show today's health summary |
| `/query health week` | Show weekly stats |
| `/query health all` | Show all health data |

## Chart Commands

| User asks | Action |
|-----------|--------|
| `/chart pee` | Generate bar chart of pee events (14 days) |
| `/chart water` | Generate water intake chart with goal line |
| `/chart health` | Generate radar chart: Today vs Goals |

## Installation

These shortcuts are defined in `SOUL.md` and loaded by Clawdbot at startup. If SOUL.md is lost or reset, re-add these mappings to restore shortcut functionality.

## Usage

When parsing user messages, detect the shortcut pattern and execute the corresponding script:

```bash
# Example: "W 24" → water 24oz
node ~/clawd/skills/goc-health-tracker/scripts/log.cjs water 24

# Example: "Gym 30" → exercise 30min
node ~/clawd/skills/goc-health-tracker/scripts/log.cjs exercise 30

# Example: "P" → pee
node ~/clawd/skills/goc-health-tracker/scripts/log.cjs pee

# Example: "POOP" → poop
node ~/clawd/skills/goc-health-tracker/scripts/log.cjs poop
```

## Script Output

All scripts return a confirmation message like:
```
✅ Pee logged at 15:30
✅ Water logged: 24oz at 15:30
✅ Energy logged: 7/10 at 15:30
```

Return this output to the user as-is.
