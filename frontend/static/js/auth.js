/* AI Resume & Portfolio Builder - Authentication Handler */
const API_BASE_URL = "https://ai-resume-backend-1lisp.onrender.com";

document.addEventListener('DOMContentLoaded', () => {
  // Toggle forms
  const toRegisterLink = document.getElementById('to-register');
  const toLoginLink = document.getElementById('to-login');
  const loginFormDiv = document.getElementById('login-form-container');
  const registerFormDiv = document.getElementById('register-form-container');
  
  if (toRegisterLink && toLoginLink) {
    toRegisterLink.addEventListener('click', (e) => {
      e.preventDefault();
      loginFormDiv.style.display = 'none';
      registerFormDiv.style.display = 'block';
    });
    
    toLoginLink.addEventListener('click', (e) => {
      e.preventDefault();
      registerFormDiv.style.display = 'none';
      loginFormDiv.style.display = 'block';
    });
  }

  // Handle Register form submit
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('reg-username').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const password = document.getElementById('reg-password').value;
      const confirmPassword = document.getElementById('reg-confirm-password').value;
      
      if (!username || !email || !password) {
        showToast('All fields are required.', 'error');
        return;
      }
      
      if (password !== confirmPassword) {
        showToast('Passwords do not match.', 'error');
        return;
      }
      
      const submitBtn = registerForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<div class="spinner"></div> Registering...';
      
      try {
        const data = await API.register(username, email, password);
        showToast('Account created successfully!', 'success');
        // Redirect to dashboard
        initAppSession(data.user);
      } catch (err) {
        showToast(err.message || 'Registration failed.', 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });
  }

  // Handle Login form submit
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const usernameOrEmail = document.getElementById('login-username').value.trim();
      const password = document.getElementById('login-password').value;
      
      if (!usernameOrEmail || !password) {
        showToast('Username/Email and Password are required.', 'error');
        return;
      }
      
      const submitBtn = loginForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<div class="spinner"></div> Logging in...';
      
      try {
        const data = await API.login(usernameOrEmail, password);
        showToast('Logged in successfully!', 'success');
        initAppSession(data.user);
      } catch (err) {
        showToast(err.message || 'Login failed.', 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });
  }

  // Handle Logout button click
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      try {
        await API.logout();
        showToast('Logged out successfully.', 'success');
        // Show auth view
        document.getElementById('auth-view').style.display = 'flex';
        document.getElementById('app-view').style.display = 'none';
      } catch (err) {
        showToast('Logout failed.', 'error');
      }
    });
  }

  // Initial session check
  checkSession();
});

// Toast notification helper
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let icon = '✓';
  if (type === 'error') icon = '✗';
  if (type === 'warning') icon = '⚠';
  
  toast.innerHTML = `<span><strong>${icon}</strong> ${message}</span>`;
  container.appendChild(toast);
  
  // Slide out after 3.5s, then remove
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(50px)';
    toast.style.transition = 'all 0.5s ease';
    setTimeout(() => toast.remove(), 500);
  }, 3500);
}

// Check if user is already logged in
async function checkSession() {
  const authView = document.getElementById('auth-view');
  const appView = document.getElementById('app-view');
  
  try {
    const data = await API.getCurrentUser();
    if (data.authenticated && data.user) {
      initAppSession(data.user);
    } else {
      authView.style.display = 'flex';
      appView.style.display = 'none';
    }
  } catch (err) {
    authView.style.display = 'flex';
    appView.style.display = 'none';
  }
}

// Initialize workspace session details
function initAppSession(user) {
  document.getElementById('auth-view').style.display = 'none';
  document.getElementById('app-view').style.display = 'flex';
  
  // Set User Profile name & Avatar
  const uName = user.username || 'User';
  document.getElementById('session-username').innerText = uName;
  document.getElementById('session-email').innerText = user.email || '';
  document.getElementById('session-avatar').innerText = uName.substring(0, 2).toUpperCase();
  
  // Load user profile and start application triggers
  if (window.loadUserProfile) {
    window.loadUserProfile();
  }
}
window.showToast = showToast; // Export to other scripts
