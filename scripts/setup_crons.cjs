#!/usr/bin/env node
/**
 * Setup health tracker crons
 * Usage: node setup_crons.cjs <install|verify|remove>
 */

const { execSync } = require('child_process');

const CRON_SCHEDULE = [
  { hour: 7, minute: 0, emoji: '🌅', title: 'Morning Check-in', text: 'How\'d you sleep? Energy level 1-10?\n\n**Quick log:** `P` (pee) · `W 24` (water oz) · `E 7` (energy 1-10) · `S 7` (sleep hrs) · `Gym 30` (exercise)' },
  { hour: 7, minute: 30, emoji: '🔍', title: 'Morning Analysis', text: 'Checking your morning data...\n\n**Quick log:** `P` · `W 24` · `E 7` · `Gym 30`' },
  { hour: 9, minute: 0, emoji: '☀️', title: 'Midday Check', text: 'Water intake? Energy?\n\n**Quick log:** `P` · `W 24` · `E 7` · `Gym 30`' },
  { hour: 9, minute: 30, emoji: '🔍', title: 'Midday Analysis', text: 'Reviewing your patterns...\n\n**Quick log:** `P` · `W 24` · `E 7` · `Gym 30`' },
  { hour: 11, minute: 0, emoji: '💧', title: 'Hydration Check', text: 'How much water since waking?\n\n**Quick log:** `P` · `W 24` · `E 7` · `Gym 30`' },
  { hour: 11, minute: 30, emoji: '🔍', title: 'Late Morning Analysis', text: 'Hydration + energy trends...\n\n**Quick log:** `P` · `W 24` · `E 7` · `Gym 30`' },
  { hour: 13, minute: 0, emoji: '🌞', title: 'Afternoon Check', text: 'Lunch done? Hydrated? Afternoon slump?\n\n📍 Guessing: **work** (1pm = work hours)\n\n**Quick log:** `P` · `W 24` · `E 7` · `Gym 30` · `L home` (update location)' },
  { hour: 13, minute: 30, emoji: '🔍', title: 'Afternoon Analysis', text: 'Afternoon patterns...\n\n**Quick log:** `P` · `W 24` · `E 7` · `Gym 30`' },
  { hour: 15, minute: 0, emoji: '🏋️', title: 'Activity Check', text: 'Exercise today? Body feeling?\n\n**Quick log:** `P` · `W 24` · `E 7` · `Gym 30`' },
  { hour: 15, minute: 30, emoji: '🔍', title: 'Mid-Afternoon Analysis', text: 'Activity + hydration trends...\n\n**Quick log:** `P` · `W 24` · `E 7` · `Gym 30`' },
  { hour: 17, minute: 0, emoji: '🌅', title: 'Evening Check', text: 'Day going well? Total water? Exercise done?\n\n**Quick log:** `P` · `W 24` · `E 7` · `Gym 30`' },
  { hour: 17, minute: 30, emoji: '🔍', title: 'Evening Analysis', text: 'Daily patterns review...\n\n**Quick log:** `P` · `W 24` · `E 7` · `Gym 30`' },
  { hour: 19, minute: 0, emoji: '🌙', title: 'Dinner Check', text: 'Evening meal? Feeling good?\n\n**Quick log:** `P` · `W 24` · `E 7` · `Gym 30`' },
  { hour: 19, minute: 30, emoji: '🔍', title: 'Night Analysis', text: 'Full day data review...\n\n**Quick log:** `P` · `W 24` · `E 7` · `Gym 30`' },
  { hour: 21, minute: 0, emoji: '😴', title: 'Sleep Prep', text: 'Ready for bed? Sleep goals?\n\n**Quick log:** `P` · `W 24` · `E 7` · `S 7` · `Gym 30`' },
  { hour: 21, minute: 30, emoji: '🔍', title: 'Pre-Sleep Analysis', text: 'Day summary + logs...\n\n**Quick log:** `P` · `W 24` · `E 7` · `Gym 30`' },
];

function getCronPayload(schedule) {
  return JSON.stringify({
    kind: 'systemEvent',
    text: `${schedule.emoji} **${schedule.title}**\n\n${schedule.text}`
  });
}

function installCrons() {
  console.log('Installing health tracker crons...\n');
  
  CRON_SCHEDULE.forEach((schedule) => {
    const cronExpr = `${schedule.minute} ${schedule.hour} * * *`;
    const name = `health-tracker-${schedule.hour}${schedule.minute.toString().padStart(2, '0')}`;
    const text = `${schedule.emoji} **${schedule.title}**\n\n${schedule.text}`;
    
    try {
      // Use --cron for schedule and --system-event for the message
      execSync(`clawdbot cron add --name "${name}" --cron "${cronExpr}" --system-event '${text}' --agent main --wake now --deliver`, {
        encoding: 'utf8',
        stdio: 'pipe'
      });
      console.log(`✅ ${schedule.hour}:${schedule.minute.toString().padStart(2, '0')} - ${schedule.title}`);
    } catch (err) {
      console.log(`❌ ${schedule.hour}:${schedule.minute.toString().padStart(2, '0')} - Failed: ${err.message}`);
    }
  });
  
  console.log('\nDone! Crons will fire at scheduled times.');
}

function verifyCrons() {
  console.log('Verifying health tracker crons...\n');
  
  try {
    const output = execSync('clawdbot cron list', { encoding: 'utf8' });
    const lines = output.trim().split('\n');
    
    // Find header line and parse columns
    let idStart = 0, nameStart = 36, scheduleStart = 66, nextStart = 96, statusStart = 112;
    
    const healthCrons = [];
    
    lines.forEach(line => {
      if (line.includes('health-tracker-')) {
        const name = line.substring(nameStart, scheduleStart).trim();
        const next = line.substring(nextStart, statusStart).trim();
        const enabled = !line.includes('disabled');
        
        if (name.startsWith('health-tracker-')) {
          healthCrons.push({ name, next, enabled });
        }
      }
    });
    
    if (healthCrons.length === 0) {
      console.log('❌ No health tracker crons found.');
      console.log('Run: node scripts/setup_crons.cjs install');
      return;
    }
    
    // Sort by time
    healthCrons.sort((a, b) => {
      const timeA = a.name.replace('health-tracker-', '');
      const timeB = b.name.replace('health-tracker-', '');
      return timeA.localeCompare(timeB);
    });
    
    console.log(`Found ${healthCrons.length} health tracker crons:\n`);
    
    healthCrons.forEach(cron => {
      const status = cron.enabled ? '✅' : '❌';
      console.log(`${status} ${cron.name.replace('health-tracker-', '')} - Next: ${cron.next}`);
    });
    
    console.log('\nTo verify manually: clawdbot cron list');
  } catch (err) {
    console.log('❌ Failed to list crons:', err.message);
    console.log('Make sure Clawdbot Gateway is running.');
  }
}

function removeCrons() {
  console.log('Removing health tracker crons...\n');
  
  try {
    const output = execSync('clawdbot cron list', { encoding: 'utf8' });
    const lines = output.trim().split('\n');
    
    let idStart = 0;
    
    const healthCronIds = [];
    
    lines.forEach(line => {
      if (line.includes('health-tracker-')) {
        const id = line.substring(0, 36).trim();
        if (id && !id.includes('ID') && !id.includes('----')) {
          healthCronIds.push(id);
        }
      }
    });
    
    if (healthCronIds.length === 0) {
      console.log('No health tracker crons to remove.');
      return;
    }
    
    healthCronIds.forEach(id => {
      try {
        execSync(`clawdbot cron remove --id "${id}"`, { encoding: 'utf8' });
        console.log(`✅ Removed cron ${id.substring(0, 8)}...`);
      } catch (err) {
        console.log(`❌ Failed to remove cron: ${err.message}`);
      }
    });
    
    console.log('\nDone!');
  } catch (err) {
    console.log('❌ Failed:', err.message);
  }
}

function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'verify';
  
  switch (command) {
    case 'install':
    case 'add':
      installCrons();
      break;
    case 'verify':
    case 'check':
      verifyCrons();
      break;
    case 'remove':
    case 'delete':
      removeCrons();
      break;
    case 'help':
    default:
      console.log('Health Tracker Cron Setup');
      console.log('');
      console.log('Usage: node scripts/setup_crons.cjs <command>');
      console.log('');
      console.log('Commands:');
      console.log('  install   - Create all health check crons');
      console.log('  verify    - List configured crons and next run times');
      console.log('  remove    - Delete all health check crons');
      console.log('  help      - Show this help');
      break;
  }
}

main();
