const API_BASE = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.protocol === "file:"
  ? "http://localhost:5000"
  : "https://online-movie-five.vercel.app";
let isLogin = true;

const toast = document.getElementById("toast");
const toastMsg = document.getElementById("toast-message");

function showToast(message, type = "success") {
  toastMsg.innerText = message;
  toast.style.display = "flex";
  if (type === "error") {
    toast.style.border = "1px solid rgba(244, 63, 94, 0.3)";
    toast.style.boxShadow = "0 8px 32px rgba(0, 0, 0, 0.4), 0 0 15px rgba(244, 63, 94, 0.25)";
    toast.style.color = "#fb7185";
  } else {
    toast.style.border = "1px solid rgba(16, 185, 129, 0.3)";
    toast.style.boxShadow = "0 8px 32px rgba(0, 0, 0, 0.4), 0 0 15px rgba(16, 185, 129, 0.25)";
    toast.style.color = "#34d399";
  }
  setTimeout(() => {
    toast.style.display = "none";
  }, 3500);
}

const toggleBtn = document.getElementById("toggle-auth");
const nameContainer = document.getElementById("name-container");
const phoneContainer = document.getElementById("phone-container");
const loginLabel = document.getElementById("login-label");
const loginInput = document.getElementById("login-input");
const submitBtn = document.getElementById("submit-btn");
const authTitle = document.getElementById("auth-title");
const authSubtitle = document.getElementById("auth-subtitle");

toggleBtn.addEventListener("click", () => {
  isLogin = !isLogin;
  const nameInput = document.getElementById("name-input");
  const phoneInput = document.getElementById("phone-input");

  if (isLogin) {
    authTitle.innerText = "Welcome Back";
    authSubtitle.innerText = "Login to access your bookings and offers";
    nameContainer.style.display = "none";
    phoneContainer.style.display = "none";
    nameInput.required = false;
    phoneInput.required = false;
    loginLabel.innerText = "Username or Phone Number";
    loginInput.placeholder = "Enter name or phone";
    loginInput.type = "text";
    submitBtn.innerText = "Log In";
    toggleBtn.innerText = "New user? Create an account";
  } else {
    authTitle.innerText = "Create Account";
    authSubtitle.innerText = "Sign up to start booking premium movies";
    nameContainer.style.display = "flex";
    phoneContainer.style.display = "flex";
    nameInput.required = true;
    phoneInput.required = true;
    loginLabel.innerText = "Email Address";
    loginInput.placeholder = "Enter email";
    loginInput.type = "email";
    submitBtn.innerText = "Register";
    toggleBtn.innerText = "Already have an account? Log In";
  }
});

document.getElementById("auth-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const login = loginInput.value;
  const password = document.getElementById("password-input").value;
  const name = document.getElementById("name-input").value;
  const phone = document.getElementById("phone-input").value;

  try {
    if (isLogin) {
      const res = await fetch(`${API_BASE}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login, password })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem("user", JSON.stringify(data.user));
        showToast("Login Successful!");
        setTimeout(() => { window.location.href = "home.html"; }, 1000);
      } else {
        showToast(data.message || "Invalid credentials", "error");
      }
    } else {
      const res = await fetch(`${API_BASE}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email: login, phone, password })
      });
      const data = await res.json();
      if (data.success) {
        showToast("Registration successful! Please login.");
        toggleBtn.click();
      } else {
        showToast(data.message || "Registration failed", "error");
      }
    }
  } catch (err) {
    showToast("Server Connection Failed", "error");
  }
});
