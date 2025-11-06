// === Skill Tracker Dashboard (Enhanced with Real YouTube Tracking) ===

const VIDEO_LINKS = [
  "https://www.youtube.com/watch?v=UmnCZ7-9yDY&t=1557s",
  "https://www.youtube.com/watch?v=e7sAf4SbS_g&t=28579s",
  "https://www.youtube.com/watch?v=HcOc7P5BMi4&t=2007s",
  "https://www.youtube.com/watch?v=ESnrn1kAD4E&t=6474s",
  "https://www.youtube.com/watch?v=UrsmFxEIp5k",
  "https://www.youtube.com/watch?v=0oeap0QDslY&list=PLxCzCOWd7aiFAN6I8CuViBuCdJgiOkT2Y"
];

const user = JSON.parse(localStorage.getItem("st_user") || "null");
if (!user) {
  window.location.href = "login.html";
}

const userGreeting = document.getElementById("user-greeting");
const logoutBtn = document.getElementById("logout-btn");
const cardsEl = document.getElementById("cards");
const progressFill = document.getElementById("progress-fill");
const progressText = document.getElementById("progress-text");
const playerModal = document.getElementById("player-modal");
const playerContainer = document.getElementById("player-container");
const closePlayerBtn = document.getElementById("close-player");
const markCompleteBtn = document.getElementById("mark-complete");

let players = {};
let currentVideoIndex = null;
let ytReady = false;

// Greet user
userGreeting.textContent = `Welcome, ${user.name} 👋`;

function parseYouTubeId(url) {
  const match = url.match(/v=([^&]+)/);
  return match ? match[1] : null;
}

function getVideoMap(email) {
  const all = JSON.parse(localStorage.getItem("st_video_watched") || "{}");
  if (!all[email]) {
    all[email] = {};
    VIDEO_LINKS.forEach(v => all[email][v] = "not_started");
  }
  localStorage.setItem("st_video_watched", JSON.stringify(all));
  return all[email];
}

function saveVideoMap(email, map) {
  const all = JSON.parse(localStorage.getItem("st_video_watched") || "{}");
  all[email] = map;
  localStorage.setItem("st_video_watched", JSON.stringify(all));
}

function renderCards() {
  const map = getVideoMap(user.email);
  cardsEl.innerHTML = "";
  VIDEO_LINKS.forEach((link, i) => {
    const id = parseYouTubeId(link);
    const state = map[link] || "not_started";
    const statusColor =
      state === "completed" ? "✅ Completed" :
      state === "in_progress" ? "⏳ In Progress" :
      "▶ Not Started";

    const card = document.createElement("div");
    card.className = "video-card";
    card.innerHTML = `
      <div class="thumb" style="background-image:url('https://img.youtube.com/vi/${id}/hqdefault.jpg')"></div>
      <div class="card-body">
        <h3>Video ${i + 1}</h3>
        <p>${statusColor}</p>
        <button class="btn" data-index="${i}">Watch</button>
      </div>
    `;
    cardsEl.appendChild(card);
  });
  updateProgress();
}

function updateProgress() {
  const map = getVideoMap(user.email);
  const total = VIDEO_LINKS.length;
  const done = Object.values(map).filter(v => v === "completed").length;
  const percent = Math.round((done / total) * 100);
  progressFill.style.width = `${percent}%`;
  progressText.textContent = `${percent}%`;
}

// --- YouTube Player Integration ---
function onYouTubeIframeAPIReady() {
  ytReady = true;
}

window.onYouTubeIframeAPIReady = onYouTubeIframeAPIReady;

cardsEl.addEventListener("click", (e) => {
  if (e.target.tagName === "BUTTON") {
    const index = Number(e.target.dataset.index);
    openPlayer(index);
  }
});

function openPlayer(index) {
  if (!ytReady) {
    alert("YouTube API still loading... try again in a moment");
    return;
  }

  const link = VIDEO_LINKS[index];
  const id = parseYouTubeId(link);
  currentVideoIndex = index;

  playerContainer.innerHTML = `<div id="yt-player"></div>`;
  playerModal.classList.remove("hidden");

  players[index] = new YT.Player("yt-player", {
    height: "390",
    width: "640",
    videoId: id,
    playerVars: { autoplay: 1 },
    events: {
      onStateChange: onPlayerStateChange,
    },
  });

  const map = getVideoMap(user.email);
  map[link] = "in_progress";
  saveVideoMap(user.email, map);
  renderCards();
}

function onPlayerStateChange(event) {
  const link = VIDEO_LINKS[currentVideoIndex];
  const map = getVideoMap(user.email);

  if (event.data === YT.PlayerState.PLAYING) {
    map[link] = "in_progress";
  } else if (event.data === YT.PlayerState.ENDED) {
    map[link] = "completed";
  }

  saveVideoMap(user.email, map);
  renderCards();
}

closePlayerBtn.addEventListener("click", () => {
  playerModal.classList.add("hidden");
  playerContainer.innerHTML = "";
  currentVideoIndex = null;
});

markCompleteBtn.addEventListener("click", () => {
  if (currentVideoIndex === null) return;
  const link = VIDEO_LINKS[currentVideoIndex];
  const map = getVideoMap(user.email);
  map[link] = "completed";
  saveVideoMap(user.email, map);
  renderCards();
  playerModal.classList.add("hidden");
  playerContainer.innerHTML = "";
});

logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("st_user");
  window.location.href = "login.html";
});

// Initial render
renderCards();
