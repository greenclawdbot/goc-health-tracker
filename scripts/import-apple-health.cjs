#!/usr/bin/env node
/**
 * Import Apple Health export XML to clawd health-tracker.json
 * Usage: node import-apple-health.cjs <path-to-export.xml>
 * Note: Uses regex parsing - no external dependencies needed
 */

const fs = require('fs');
const path = require('path');

const HEALTH_FILE = path.join(process.env.HOME, 'clawd', 'health-tracker.json');

function loadHealthData() {
  if (fs.existsSync(HEALTH_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(HEALTH_FILE, 'utf8'));
    } catch (e) {
      console.error('Error loading health data:', e.message);
      return null;
    }
  }
  return null;
}

function saveHealthData(data) {
  fs.writeFileSync(HEALTH_FILE, JSON.stringify(data, null, 2));
  console.log(`✅ Saved to ${HEALTH_FILE}`);
}

function importAppleHealth(xmlPath) {
  if (!fs.existsSync(xmlPath)) {
    console.error(`❌ File not found: ${xmlPath}`);
    process.exit(1);
  }

  const xmlContent = fs.readFileSync(xmlPath, 'utf8');
  const healthData = loadHealthData();
  
  if (!healthData) {
    console.error('❌ No existing health data found');
    process.exit(1);
  }

  if (!healthData.metrics) healthData.metrics = {};
  if (!healthData.metrics.exercise) healthData.metrics.exercise = { entries: [] };
  if (!healthData.metrics.sleep) healthData.metrics.sleep = { entries: [] };

  // Parse Record elements using regex
  const recordRegex = /<Record[^>]*type="([^"]*)"[^>]*value="([^"]*)"[^>]*startDate="([^"]*)"[^>]*endDate="([^"]*)"[^>]*\/?>/g;
  const records = [];
  let match;
  
  while ((match = recordRegex.exec(xmlContent)) !== null) {
    records.push({
      type: match[1],
      value: match[2],
      startDate: match[3],
      endDate: match[4]
    });
  }

  console.log(`📊 Found ${records.length} records in Apple Health export`);

  let imported = 0;
  const seen = new Set();

  for (const record of records) {
    const type = record.type;
    const value = parseFloat(record.value);
    const timestamp = record.startDate; // Already ISO format
    
    // Create unique key to avoid duplicates
    const key = `${type}_${timestamp}`;
    if (seen.has(key)) continue;
    seen.add(key);

    // Map Apple Health type to our metric
    if (type === 'HKQuantityTypeIdentifierStepCount' && value > 0) {
      // Steps → Exercise (treating 1000 steps as 10 min exercise)
      const exerciseMinutes = Math.round(value / 100);
      if (exerciseMinutes > 0) {
        healthData.metrics.exercise.entries.push({
          timestamp,
          value: exerciseMinutes
        });
        imported++;
      }
    } else if (type === 'HKCategoryTypeIdentifierSleepAnalysis') {
      // Sleep analysis - value is "Asleep" or "InBed"
      if (record.value === 'Asleep' || record.value.includes('Asleep')) {
        const start = new Date(record.startDate);
        const end = new Date(record.endDate);
        const hours = (end - start) / (1000 * 60 * 60);
        if (hours > 0) {
          healthData.metrics.sleep.entries.push({
            timestamp,
            value: Math.round(hours * 10) / 10
          });
          imported++;
        }
      }
    }
  }

  saveHealthData(healthData);
  console.log(`✅ Imported ${imported} entries (Steps → Exercise, Sleep)`);
}

const args = process.argv.slice(2);
if (args.length === 0) {
  console.log('Usage: node import-apple-health.cjs <path-to-export.xml>');
  console.log('Example: node import-apple-health.cjs ~/clawd/apple-shortcuts/export.xml');
  process.exit(0);
}

importAppleHealth(args[0]);
