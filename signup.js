document.getElementById('signup-form').addEventListener('submit', (e) => {
  e.preventDefault();

  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim().toLowerCase();
  const password = document.getElementById('password').value.trim();
  const confirm = document.getElementById('confirm-password').value.trim();

  if (!name || !email || !password || !confirm) {
    alert('Please fill all fields.');
    return;
  }

  if (password.length < 6) {
    alert('Password must be at least 6 characters.');
    return;
  }

  if (password !== confirm) {
    alert('Passwords do not match.');
    return;
  }

  const users = JSON.parse(localStorage.getItem('st_users') || '{}');
  if (users[email]) {
    alert('Account already exists! Try logging in.');
    window.location.href = 'login.html';
    return;
  }

  users[email] = { name, email, password };
  localStorage.setItem('st_users', JSON.stringify(users));
  localStorage.setItem('st_user', JSON.stringify(users[email]));

  alert('Account created successfully!');
  window.location.href = 'dashboard.html';
});
