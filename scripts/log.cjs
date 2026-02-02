#!/usr/bin/env node
/**
 * Log health events to health-tracker.json
 * Usage: node log.js <pee|poop|water|exercise|sleep|energy|food|location> [value]
 */

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(process.env.HOME || process.env.USERPROFILE, 'clawd', 'health-tracker.json');

function loadData() {
  if (fs.existsSync(DATA_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      if (!data.metrics) data.metrics = {};
      if (!data.events) data.events = {};
      return data;
    } catch (e) {
      // File exists but invalid JSON
    }
  }
  return {
    version: "1",
    metrics: {
      pee: { type: "timeseries", unit: "count", entries: [] },
      poop: { type: "timeseries", unit: "count", entries: [] },
      water: { type: "timeseries", unit: "oz", entries: [] },
      exercise: { type: "timeseries", unit: "minutes", entries: [] },
      sleep: { type: "timeseries", unit: "hours", entries: [] },
      wake: { type: "timeseries", unit: "timestamp", entries: [] },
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
}

function saveData(data) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function getTimestamp() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}-08:00`;
}

function formatTime(ts) {
  return ts.split('T')[1].slice(0, 5);
}

function logPee(data) {
  const ts = getTimestamp();
  if (!data.metrics.pee) data.metrics.pee = { type: "timeseries", unit: "count", entries: [] };
  data.metrics.pee.entries.push({ timestamp: ts });
  saveData(data);
  return `✅ Pee logged at ${formatTime(ts)}`;
}

function logPoop(data) {
  const ts = getTimestamp();
  if (!data.metrics.poop) data.metrics.poop = { type: "timeseries", unit: "count", entries: [] };
  data.metrics.poop.entries.push({ timestamp: ts });
  saveData(data);
  return `✅ Poop logged at ${formatTime(ts)}`;
}

function logWater(data, oz) {
  const val = parseInt(oz);
  if (isNaN(val)) return `❌ Error: '${oz}' is not a number. Use: node log.js water 24`;
  const ts = getTimestamp();
  if (!data.metrics.water) data.metrics.water = { type: "timeseries", unit: "oz", entries: [] };
  data.metrics.water.entries.push({ timestamp: ts, value: val });
  saveData(data);
  return `✅ Water logged: ${val}oz at ${formatTime(ts)}`;
}

function logExercise(data, minutes) {
  const val = parseInt(minutes);
  if (isNaN(val)) return `❌ Error: '${minutes}' is not a number. Use: node log.js exercise 30`;
  const ts = getTimestamp();
  if (!data.metrics.exercise) data.metrics.exercise = { type: "timeseries", unit: "minutes", entries: [] };
  data.metrics.exercise.entries.push({ timestamp: ts, value: val });
  saveData(data);
  return `✅ Exercise logged: ${val}min at ${formatTime(ts)}`;
}

function logSleep(data, hours) {
  const val = parseFloat(hours);
  if (isNaN(val)) return `❌ Error: '${hours}' is not a number. Use: node log.js sleep 7.5`;
  const ts = getTimestamp();
  if (!data.metrics.sleep) data.metrics.sleep = { type: "timeseries", unit: "hours", entries: [] };
  data.metrics.sleep.entries.push({ timestamp: ts, value: val });
  saveData(data);
  return `✅ Sleep logged: ${val}h at ${formatTime(ts)}`;
}

function logEnergy(data, level) {
  const val = parseInt(level);
  if (isNaN(val) || val < 1 || val > 10) return `❌ Error: Energy must be 1-10. Use: node log.js energy 7`;
  const ts = getTimestamp();
  if (!data.metrics.energy) data.metrics.energy = { type: "timeseries", unit: "1-10", entries: [] };
  data.metrics.energy.entries.push({ timestamp: ts, value: val });
  saveData(data);
  return `✅ Energy logged: ${val}/10 at ${formatTime(ts)}`;
}

function logWake(data) {
  const ts = getTimestamp();
  if (!data.metrics.wake) data.metrics.wake = { type: "timeseries", unit: "timestamp", entries: [] };
  data.metrics.wake.entries.push({ timestamp: ts });
  saveData(data);
  return `✅ Wake time logged at ${formatTime(ts)}`;
}

function logFood(data, item) {
  const ts = getTimestamp();
  if (!data.events.food) data.events.food = { type: "log", entries: [] };
  data.events.food.entries.push({ timestamp: ts, item: item });
  
  // Also log the raw message for conversation tracking
  const rawMessage = process.env.RAW_MESSAGE || item;
  if (!data.events.conversations) data.events.conversations = { type: "log", entries: [] };
  data.events.conversations.entries.push({ 
    timestamp: ts, 
    rawMessage: rawMessage,
    extracted: { food: item }
  });
  
  saveData(data);
  return `✅ Food logged: '${item}' at ${formatTime(ts)}`;
}

function logLocation(data, location) {
  const ts = getTimestamp();
  if (!data.events.location) data.events.location = { type: "state", entries: [] };
  data.events.location.entries.push({ timestamp: ts, location: location });
  saveData(data);
  return `✅ Location logged: ${location} at ${formatTime(ts)}`;
}

function main() {
  const args = process.argv.slice(2);
  if (args.length < 1) {
    return console.log("Usage: node log.js <pee|poop|water|exercise|sleep|energy|food|location> [value]");
  }

  const command = args[0].toLowerCase();
  const data = loadData();
  let result;

  switch (command) {
    case 'pee': result = logPee(data); break;
    case 'poop': result = logPoop(data); break;
    case 'water': 
      result = args.length < 2 ? "❌ Error: Water requires ounces. Use: node log.js water 24" : logWater(data, args[1]);
      break;
    case 'exercise':
      result = args.length < 2 ? "❌ Error: Exercise requires minutes. Use: node log.js exercise 30" : logExercise(data, args[1]);
      break;
    case 'sleep':
      result = args.length < 2 ? "❌ Error: Sleep requires hours. Use: node log.js sleep 7.5" : logSleep(data, args[1]);
      break;
    case 'wake':
      result = logWake(data);
      break;
    case 'energy':
      result = args.length < 2 ? "❌ Error: Energy requires 1-10. Use: node log.js energy 7" : logEnergy(data, args[1]);
      break;
    case 'food':
      result = args.length < 2 ? "❌ Error: Food requires item. Use: node log.js food 'coffee'" : logFood(data, args.slice(1).join(' '));
      break;
    case 'location':
      result = args.length < 2 ? "❌ Error: Location requires place. Use: node log.js location work" : logLocation(data, args[1]);
      break;
    default:
      result = `❌ Unknown command: ${command}. Use: pee, poop, water, exercise, sleep, energy, food, location`;
  }

  console.log(result);
}

main();
