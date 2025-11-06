const form = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("toggle-password");

togglePassword.addEventListener("click", () => {
  const type = passwordInput.type === "password" ? "text" : "password";
  passwordInput.type = type;
  togglePassword.textContent = type === "password" ? "👁️" : "🙈";
});

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const email = emailInput.value.trim().toLowerCase();
  const pass = passwordInput.value.trim();

  if (!email || !pass) {
    alert("Please enter both email and password");
    return;
  }

  const users = JSON.parse(localStorage.getItem("st_users") || "{}");

  if (users[email] && users[email].password === pass) {
    localStorage.setItem("st_user", JSON.stringify(users[email]));
    alert("Login successful!");
    window.location.href = "dashboard.html";
  } else {
    alert("Invalid email or password");
  }
});
