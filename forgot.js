document.getElementById("forgot-form").addEventListener("submit", (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim().toLowerCase();
  const newPass = document.getElementById("new-password").value.trim();
  const confirm = document.getElementById("confirm-password").value.trim();

  if (!email || !newPass || !confirm) {
    alert("Please fill all fields.");
    return;
  }

  if (newPass.length < 6) {
    alert("Password must be at least 6 characters.");
    return;
  }

  if (newPass !== confirm) {
    alert("Passwords do not match.");
    return;
  }

  const users = JSON.parse(localStorage.getItem("st_users") || "{}");

  if (!users[email]) {
    alert("No account found with this email.");
    return;
  }

  // Update password
  users[email].password = newPass;
  localStorage.setItem("st_users", JSON.stringify(users));

  alert("Password reset successfully! You can now log in.");
  window.location.href = "login.html";
});
