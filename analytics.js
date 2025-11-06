// analytics.js
// Reads per-user video states from localStorage and renders charts with Chart.js

// Utility: read current user
function getCurrentUser() {
  return JSON.parse(localStorage.getItem('st_user') || 'null');
}

// Utility: read video map for user
function getVideoMap(email) {
  const all = JSON.parse(localStorage.getItem('st_video_watched') || '{}');
  return all[email] || {};
}

// Video links (must match the ones used in dashboard)
const VIDEO_LINKS = [
  "https://www.youtube.com/watch?v=UmnCZ7-9yDY&t=1557s",
  "https://www.youtube.com/watch?v=e7sAf4SbS_g&t=28579s",
  "https://www.youtube.com/watch?v=HcOc7P5BMi4&t=2007s",
  "https://www.youtube.com/watch?v=ESnrn1kAD4E&t=6474s",
  "https://www.youtube.com/watch?v=UrsmFxEIp5k",
  "https://www.youtube.com/watch?v=0oeap0QDslY&list=PLxCzCOWd7aiFAN6I8CuViBuCdJgiOkT2Y"
];

// small helper to extract id (for thumbnails)
function parseYouTubeId(url) {
  const m = url.match(/v=([^&]+)/);
  return m ? m[1] : null;
}

// DOM
const userGreeting = document.getElementById('user-greeting');
const summaryText = document.getElementById('summary-text');
const percentText = document.getElementById('percent-text');
const videoListEl = document.getElementById('video-list');
const refreshBtn = document.getElementById('refresh-btn');

const donutCtx = document.getElementById('donutChart').getContext('2d');
const barCtx = document.getElementById('barChart').getContext('2d');

let donutChart = null;
let barChart = null;

function buildData() {
  const user = getCurrentUser();
  if (!user) {
    // not logged in -> redirect to login
    window.location.href = 'login.html';
    return null;
  }
  const map = getVideoMap(user.email);

  // ensure map uses known links (initialize missing)
  VIDEO_LINKS.forEach(link => {
    if (!map[link]) map[link] = 'not_started';
  });

  const counts = { completed: 0, in_progress: 0, not_started: 0 };
  const labels = [];
  const states = [];

  VIDEO_LINKS.forEach((link, i) => {
    const state = map[link] || 'not_started';
    counts[state] = (counts[state] || 0) + 1;
    labels.push(`Video ${i+1}`);
    // map to numeric for bar (0 not started, 1 in progress, 2 completed)
    states.push(state === 'completed' ? 2 : state === 'in_progress' ? 1 : 0);
  });

  return { user, map, counts, labels, states };
}

function renderCharts() {
  const data = buildData();
  if (!data) return;

  userGreeting.textContent = `Hi, ${data.user.name}`;

  const total = VIDEO_LINKS.length;
  const done = data.counts.completed;
  const percent = Math.round((done / total) * 100);
  percentText.textContent = `${percent}%`;
  summaryText.textContent = `${done} of ${total} videos completed — ${percent}%`;

  // DONUT chart (Completed vs Remaining)
  const donutData = {
    labels: ['Completed', 'In Progress', 'Not Started'],
    datasets: [{
      data: [data.counts.completed, data.counts.in_progress, data.counts.not_started],
      backgroundColor: [
        'rgba(0, 224, 146, 0.95)',   // teal
        'rgba(255, 193, 7, 0.9)',    // amber for in-progress
        'rgba(120, 120, 128, 0.65)'  // grey for not started
      ],
      borderWidth: 0
    }]
  };

  if (donutChart) donutChart.destroy();
  donutChart = new Chart(donutCtx, {
    type: 'doughnut',
    data: donutData,
    options: {
      plugins: { legend: { position: 'bottom', labels: { color: '#e7e7e7' } } },
      maintainAspectRatio: false,
    }
  });

  // BAR chart: each video state
  // color mapping for bars
  const barColors = data.states.map(s => s === 2 ? 'rgba(0,224,146,0.9)' : s === 1 ? 'rgba(255,193,7,0.9)' : 'rgba(120,120,128,0.6)');

  const barData = {
    labels: data.labels,
    datasets: [{
      label: 'State (0=Not started,1=In progress,2=Completed)',
      data: data.states,
      backgroundColor: barColors,
      borderRadius: 6,
      barPercentage: 0.6
    }]
  };

  if (barChart) barChart.destroy();
  barChart = new Chart(barCtx, {
    type: 'bar',
    data: barData,
    options: {
      scales: {
        y: {
          min: 0,
          max: 2,
          ticks: {
            stepSize: 1,
            callback: function(val) {
              if (val === 0) return 'Not started';
              if (val === 1) return 'In progress';
              if (val === 2) return 'Completed';
              return val;
            },
            color: '#cfcfcf'
          },
          grid: { color: 'rgba(255,255,255,0.03)' }
        },
        x: { ticks: { color: '#cfcfcf' } }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function(context) {
              const v = context.raw;
              return v === 2 ? 'Completed' : v === 1 ? 'In progress' : 'Not started';
            }
          }
        }
      },
      maintainAspectRatio: false
    }
  });

  renderVideoList(data);
}

function renderVideoList(data) {
  videoListEl.innerHTML = '';
  VIDEO_LINKS.forEach((link, i) => {
    const state = data.map[link] || 'not_started';
    const id = parseYouTubeId(link) || '';
    const label = `Video ${i+1}`;
    const thumb = id ? `https://img.youtube.com/vi/${id}/mqdefault.jpg` : 'https://via.placeholder.com/160x90?text=YT';
    const badge = state === 'completed'
      ? `<span class="badge watched">Completed</span>`
      : state === 'in_progress'
        ? `<span class="badge pending">In progress</span>`
        : `<span class="badge pending">Not started</span>`;

    const item = document.createElement('div');
    item.style.display = 'flex';
    item.style.alignItems = 'center';
    item.style.gap = '12px';
    item.style.padding = '8px 10px';
    item.style.border = '1px solid rgba(255,255,255,0.03)';
    item.style.borderRadius = '8px';
    item.innerHTML = `
      <img src="${thumb}" style="width:120px;height:68px;object-fit:cover;border-radius:6px" alt="${label}" />
      <div style="flex:1">
        <div style="font-weight:600">${label}</div>
        <div class="small muted" style="margin-top:6px;font-size:13px">${link}</div>
      </div>
      <div style="text-align:right">${badge}</div>
    `;
    videoListEl.appendChild(item);
  });
}

// refresh button
refreshBtn.addEventListener('click', () => {
  renderCharts();
});

// initial render
renderCharts();

// keep charts up to date if localStorage changes in another tab
window.addEventListener('storage', (e) => {
  if (e.key === 'st_video_watched' || e.key === 'st_user') {
    renderCharts();
  }
});
