#!/usr/bin/env node
/**
 * Generate health charts from health-tracker.json
 * Usage: node chart.js <pee|water|all>
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

const DATA_FILE = path.join(process.env.HOME || process.env.USERPROFILE, 'clawd', 'health-tracker.json');
const OUTPUT_FILE = path.join(process.env.HOME || process.env.USERPROFILE, 'clawd', 'health-chart.png');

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

function formatDate(ts) {
  if (!ts) return '';
  return ts.split('T')[0].slice(5); // MM-DD format
}

function generatePeeChart(data) {
  const entries = data.metrics?.pee?.entries || [];
  if (entries.length === 0) return null;

  // Group by date and count
  const byDate = {};
  for (const e of entries) {
    const d = formatDate(e.timestamp);
    byDate[d] = (byDate[d] || 0) + 1;
  }

  const labels = Object.keys(byDate).slice(-14); // Last 14 days
  const values = labels.map(d => byDate[d]);

  const chartUrl = `https://quickchart.io/chart` +
    `?chart=${encodeURIComponent(JSON.stringify({
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Pee Events',
          data: values,
          backgroundColor: 'rgba(54, 162, 235, 0.5)',
          borderColor: 'rgba(54, 162, 235, 1)',
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        plugins: {
          title: { display: true, text: '🚽 Pee Events Over Time (Last 14 Days)' },
          legend: { display: false }
        },
        scales: {
          y: { beginAtZero: true, ticks: { stepSize: 1 } }
        }
      }
    }))}`;

  return chartUrl;
}

function generateWaterChart(data) {
  const entries = data.metrics?.water?.entries || [];
  if (entries.length === 0) return null;

  // Sum water by date
  const byDate = {};
  for (const e of entries) {
    const d = formatDate(e.timestamp);
    byDate[d] = (byDate[d] || 0) + (e.value || 0);
  }

  const labels = Object.keys(byDate).slice(-14);
  const values = labels.map(d => byDate[d]);
  const goalLine = new Array(labels.length).fill(64);

  const chartUrl = `https://quickchart.io/chart` +
    `?chart=${encodeURIComponent(JSON.stringify({
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Water (oz)',
            data: values,
            backgroundColor: 'rgba(75, 192, 192, 0.5)',
            borderColor: 'rgba(75, 192, 192, 1)',
            borderWidth: 1
          },
          {
            label: 'Goal (64oz)',
            data: goalLine,
            type: 'line',
            borderColor: 'rgba(255, 99, 132, 1)',
            borderDash: [5, 5],
            pointRadius: 0,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          title: { display: true, text: '💧 Water Intake (oz) - Last 14 Days' }
        },
        scales: {
          y: { beginAtZero: true }
        }
      }
    }))}`;

  return chartUrl;
}

function generateSummaryChart(data) {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const entries = data.metrics || {};
  
  // Today's totals
  const todayData = {};
  for (const [metric, info] of Object.entries(entries)) {
    const todayEntries = (info.entries || []).filter(e => (e.timestamp || '').startsWith(today));
    if (metric === 'water') {
      todayData[metric] = todayEntries.reduce((sum, e) => sum + (e.value || 0), 0);
    } else if (metric === 'exercise' || metric === 'sleep') {
      todayData[metric] = todayEntries.length > 0 
        ? (todayEntries.reduce((sum, e) => sum + (e.value || 0), 0) / todayEntries.length).toFixed(1)
        : 0;
    } else {
      todayData[metric] = todayEntries.length;
    }
  }

  const goals = data.goals || {};
  const metrics = ['pee', 'poop', 'water', 'exercise', 'sleep'];
  const values = metrics.map(m => todayData[m] || 0);
  const goalValues = [goals.pee || 6, goals.poop || 1, goals.water || 64, goals.exercise || 30, goals.sleep || 7.5];

  const chartUrl = `https://quickchart.io/chart` +
    `?chart=${encodeURIComponent(JSON.stringify({
      type: 'radar',
      data: {
        labels: ['Pee', 'Poop', 'Water', 'Exercise', 'Sleep'],
        datasets: [
          {
            label: 'Today',
            data: values,
            backgroundColor: 'rgba(54, 162, 235, 0.2)',
            borderColor: 'rgba(54, 162, 235, 1)',
            pointBackgroundColor: 'rgba(54, 162, 235, 1)'
          },
          {
            label: 'Goals',
            data: goalValues,
            backgroundColor: 'rgba(75, 192, 192, 0.2)',
            borderColor: 'rgba(75, 192, 192, 1)',
            pointBackgroundColor: 'rgba(75, 192, 192, 1)'
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          title: { display: true, text: `📊 Today's Health vs Goals - ${today}` }
        },
        scales: {
          r: { beginAtZero: true }
        }
      }
    }))}`;

  return chartUrl;
}

function downloadChart(url) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(OUTPUT_FILE);
    https.get(url, (response) => {
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve(OUTPUT_FILE);
      });
    }).on('error', (err) => {
      fs.unlink(OUTPUT_FILE, () => {});
      reject(err);
    });
  });
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0]?.toLowerCase() || 'all';

  const data = loadData();
  if (!data) {
    console.log('❌ No health data found.');
    return;
  }

  let chartUrl;
  switch (command) {
    case 'pee': chartUrl = generatePeeChart(data); break;
    case 'water': chartUrl = generateWaterChart(data); break;
    case 'summary': 
    case 'all': chartUrl = generateSummaryChart(data); break;
    default:
      console.log('Usage: node chart.js <pee|water|summary|all>');
      return;
  }

  if (!chartUrl) {
    console.log('❌ No data to chart.');
    return;
  }

  try {
    const file = await downloadChart(chartUrl);
    console.log(`✅ Chart saved: ${file}`);
  } catch (err) {
    console.log('❌ Error generating chart:', err.message);
  }
}

main();
