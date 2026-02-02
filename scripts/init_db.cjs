#!/usr/bin/env node
/**
 * Initialize health-tracker.json
 */

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(process.env.HOME || process.env.USERPROFILE, 'clawd', 'health-tracker.json');

function initDb() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const timestamp = `${year}-${month}-${day}T${hours}:${minutes}:${seconds}-08:00`;

  const data = {
    version: "1",
    created: timestamp,
    metrics: {
      pee: { type: "timeseries", unit: "count", entries: [] },
      poop: { type: "timeseries", unit: "count", entries: [] },
      water: { type: "timeseries", unit: "oz", entries: [] },
      exercise: { type: "timeseries", unit: "minutes", entries: [] },
      sleep: { type: "timeseries", unit: "hours", entries: [] },
      energy: { type: "timeseries", unit: "1-10", entries: [] }
    },
    events: {
      food: { type: "log", entries: [] },
      location: { type: "state", entries: [] }
    },
    goals: {
      water: 64,
      pee: 6,
      poop: 1,
      sleep: 7.5,
      exercise: 30
    }
  };

  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

  return `✅ Created ${DATA_FILE}`;
}

console.log(initDb());
