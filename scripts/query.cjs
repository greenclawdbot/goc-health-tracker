#!/usr/bin/env node
/**
 * Query health data from health-tracker.json
 * Usage: node query.js <today|week|all>
 */

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(process.env.HOME || process.env.USERPROFILE, 'clawd', 'health-tracker.json');

function loadData() {
  if (fs.existsSync(DATA_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    } catch (e) {
      return null;
    }
  }
  return null;
}

function getToday() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function formatTime(ts) {
  return ts ? ts.split('T')[1].slice(0, 5) : '';
}

function formatDate(ts) {
  return ts ? ts.split('T')[0] : '';
}

function getTodayEntries(data) {
  const today = getToday();
  const entries = {};
  for (const [metric, info] of Object.entries(data.metrics || {})) {
    entries[metric] = (info.entries || []).filter(e => (e.timestamp || '').startsWith(today));
  }
  return entries;
}

function getWeekEntries(data) {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const entries = {};
  for (const [metric, info] of Object.entries(data.metrics || {})) {
    entries[metric] = (info.entries || []).filter(e => {
      if (!e.timestamp) return false;
      const d = new Date(e.timestamp.replace('-08:00', '+00:00'));
      return d > weekAgo;
    });
  }
  return entries;
}

function formatAllData(data) {
  const lines = ['📊 **ALL HEALTH DATA**', '='.repeat(40)];

  // Metrics
  const emojiMap = { pee: '🚽', poop: '💩', water: '💧', exercise: '🏋️', sleep: '😴', energy: '⚡' };
  
  for (const [metric, info] of Object.entries(data.metrics || {})) {
    const entries = info.entries || [];
    if (entries.length === 0) continue;
    lines.push(`\n${emojiMap[metric] || '📊'} ${metric.toUpperCase()}: ${entries.length} entries`);
    for (const e of entries) {
      const ts = e.timestamp || '';
      const t = formatTime(ts);
      const d = formatDate(ts);
      const val = e.value !== undefined ? ` (${e.value})` : '';
      lines.push(`   ${d} at ${t}${val}`);
    }
  }

  // Locations
  lines.push('\n' + '='.repeat(40));
  lines.push('📍 LOCATIONS:');
  for (const loc of (data.events?.location?.entries || [])) {
    const ts = loc.timestamp || '';
    const t = formatTime(ts);
    const d = formatDate(ts);
    lines.push(`   ${d} ${t}: ${loc.location || '?'} - ${loc.note || ''}`);
  }

  // Food
  lines.push('\n' + '='.repeat(40));
  lines.push('🍽️ FOOD:');
  for (const food of (data.events?.food?.entries || [])) {
    const ts = food.timestamp || '';
    const t = formatTime(ts);
    lines.push(`   ${t}: ${food.item || '?'}`);
  }

  // Goals
  lines.push('\n' + '='.repeat(40));
  lines.push('🎯 GOALS:');
  for (const [k, v] of Object.entries(data.goals || {})) {
    lines.push(`   ${k}: ${v}`);
  }

  return lines.join('\n');
}

function formatTodaySummary(data) {
  if (!data) return '❌ No health data found.';
  
  const entries = getTodayEntries(data);
  const goals = data.goals || {};
  const lines = ['📊 **Today\'s Health Summary**', ''];

  // Pee
  const peeCount = (entries.pee || []).length;
  const peeGoal = goals.pee || 6;
  const peeStatus = peeCount >= peeGoal ? '✅' : '❌';
  lines.push(`🚽 Pee: ${peeCount}/${peeGoal} ${peeStatus}`);

  // Poop
  const poopCount = (entries.poop || []).length;
  const poopGoal = goals.poop || 1;
  const poopStatus = poopCount >= poopGoal ? '✅' : '❌';
  lines.push(`💩 Poop: ${poopCount}/${poopGoal} ${poopStatus}`);

  // Water
  const waterTotal = (entries.water || []).reduce((sum, e) => sum + (e.value || 0), 0);
  const waterGoal = goals.water || 64;
  const waterStatus = waterTotal >= waterGoal ? '✅' : '❌';
  lines.push(`💧 Water: ${waterTotal}/${waterGoal}oz ${waterStatus}`);

  // Exercise
  const exerciseTotal = (entries.exercise || []).reduce((sum, e) => sum + (e.value || 0), 0);
  const exerciseGoal = goals.exercise || 30;
  const exerciseStatus = exerciseTotal >= exerciseGoal ? '✅' : '❌';
  lines.push(`🏋️ Exercise: ${exerciseTotal}/${exerciseGoal}min ${exerciseStatus}`);

  // Sleep
  const sleepEntries = entries.sleep || [];
  if (sleepEntries.length > 0) {
    const sleepAvg = sleepEntries.reduce((sum, e) => sum + (e.value || 0), 0) / sleepEntries.length;
    const sleepGoal = goals.sleep || 7.5;
    const sleepStatus = sleepAvg >= sleepGoal ? '✅' : '❌';
    lines.push(`😴 Sleep: ${sleepAvg.toFixed(1)}/${sleepGoal}h ${sleepStatus}`);
  }

  // Energy
  const energyEntries = entries.energy || [];
  if (energyEntries.length > 0) {
    const energyAvg = energyEntries.reduce((sum, e) => sum + (e.value || 0), 0) / energyEntries.length;
    lines.push(`⚡ Energy: ${energyAvg.toFixed(1)}/10`);
  }

  // Location
  const todayLocs = (data.events?.location?.entries || []).filter(l => (l.timestamp || '').startsWith(getToday()));
  if (todayLocs.length > 0) {
    const lastLoc = todayLocs[todayLocs.length - 1];
    lines.push(`📍 Location: ${lastLoc.location || 'unknown'}`);
  }

  return lines.join('\n');
}

function formatWeekSummary(data) {
  if (!data) return '❌ No health data found.';
  
  const entries = getWeekEntries(data);
  const goals = data.goals || {};
  const lines = ['📊 **Weekly Health Summary** (Last 7 Days)', ''];

  for (const metric of ['pee', 'poop', 'water', 'exercise', 'sleep']) {
    const count = (entries[metric] || []).length;
    const goal = goals[metric] || 0;
    if (metric === 'water') {
      const total = (entries[metric] || []).reduce((sum, e) => sum + (e.value || 0), 0);
      lines.push(`${metric.charAt(0).toUpperCase() + metric.slice(1)}: ${total}/${goal * 7}oz (total)`);
    } else if (metric === 'sleep' && count > 0) {
      const avg = (entries[metric] || []).reduce((sum, e) => sum + (e.value || 0), 0) / count;
      lines.push(`${metric.charAt(0).toUpperCase() + metric.slice(1)}: ${avg.toFixed(1)}/${goal}h (avg)`);
    } else {
      lines.push(`${metric.charAt(0).toUpperCase() + metric.slice(1)}: ${count}/${goal * 7} (total)`);
    }
  }

  return lines.join('\n');
}

function main() {
  const args = process.argv.slice(2);
  const command = args[0]?.toLowerCase() || 'today';
  const data = loadData();

  let result;
  switch (command) {
    case 'today': result = formatTodaySummary(data); break;
    case 'week': result = formatWeekSummary(data); break;
    case 'all': result = formatAllData(data); break;
    default: result = `❌ Unknown query: ${command}. Use: today, week, or all`;
  }

  console.log(result);
}

main();
