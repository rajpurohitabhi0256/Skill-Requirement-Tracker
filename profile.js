// profile.js — upgraded profile dashboard
const user = JSON.parse(localStorage.getItem("st_user") || "null");
if (!user) window.location.href = "login.html";

const users = JSON.parse(localStorage.getItem("st_users") || "{}");
const videos = JSON.parse(localStorage.getItem("st_video_watched") || "{}")[user.email] || {};

const nameDisplay = document.getElementById("name-display");
const emailDisplay = document.getElementById("email-display");
const avatar = document.getElementById("avatar");
const progressFill = document.getElementById("progress-fill");
const progressText = document.getElementById("progress-text");
const completedEl = document.getElementById("completed-count");
const progressEl = document.getElementById("progress-count");
const pendingEl = document.getElementById("pending-count");

// Fill user info
nameDisplay.textContent = user.name;
emailDisplay.textContent = user.email;
avatar.textContent = user.name.charAt(0).toUpperCase();

// Calculate stats
const total = Object.keys(videos).length;
let completed = 0, inProgress = 0, notStarted = 0;
for (let key in videos) {
  const status = videos[key];
  if (status === "completed" || status === true) completed++;
  else if (status === "in_progress") inProgress++;
  else notStarted++;
}

const percent = total ? Math.round((completed / total) * 100) : 0;
progressFill.style.width = percent + "%";
progressText.textContent = `${percent}% complete`;
completedEl.textContent = completed;
progressEl.textContent = inProgress;
pendingEl.textContent = notStarted;

// Edit Info Modal
const editBtn = document.getElementById("edit-btn");
const deleteBtn = document.getElementById("delete-btn");
const editModal = document.getElementById("edit-modal");
const closeModal = document.getElementById("close-modal");
const editForm = document.getElementById("edit-form");

editBtn.addEventListener("click", () => {
  editModal.classList.remove("hidden");
  document.getElementById("edit-name").value = user.name;
  document.getElementById("edit-email").value = user.email;
});
closeModal.addEventListener("click", () => editModal.classList.add("hidden"));

editForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const newName = document.getElementById("edit-name").value.trim();
  const newEmail = document.getElementById("edit-email").value.trim().toLowerCase();
  const newPass = document.getElementById("edit-password").value.trim();
  const confirmPass = document.getElementById("edit-confirm").value.trim();

  if (!newName || !newEmail) return alert("Please fill all fields.");
  if (newPass && newPass !== confirmPass) return alert("Passwords do not match.");

  const oldEmail = user.email;
  delete users[oldEmail];
  users[newEmail] = {
    name: newName,
    email: newEmail,
    password: newPass || user.password
  };
  localStorage.setItem("st_users", JSON.stringify(users));
  localStorage.setItem("st_user", JSON.stringify(users[newEmail]));

  // move progress data
  const all = JSON.parse(localStorage.getItem("st_video_watched") || "{}");
  if (all[oldEmail]) {
    all[newEmail] = all[oldEmail];
    delete all[oldEmail];
    localStorage.setItem("st_video_watched", JSON.stringify(all));
  }

  alert("Profile updated!");
  window.location.reload();
});

deleteBtn.addEventListener("click", () => {
  if (!confirm("Are you sure you want to delete your account?")) return;
  const allUsers = JSON.parse(localStorage.getItem("st_users") || "{}");
  delete allUsers[user.email];
  localStorage.setItem("st_users", JSON.stringify(allUsers));

  const allVideos = JSON.parse(localStorage.getItem("st_video_watched") || "{}");
  delete allVideos[user.email];
  localStorage.setItem("st_video_watched", JSON.stringify(allVideos));

  localStorage.removeItem("st_user");
  alert("Account deleted successfully!");
  window.location.href = "signup.html";
});
