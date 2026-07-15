// Auth Check
const user = JSON.parse(localStorage.getItem("user"));
if (!user) {
  window.location.href = "login.html";
} else {
  document.getElementById("user-display").innerText = user.name;
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.style.display = "block";
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("user");
      window.location.href = "login.html";
    });
  }
}

// Toast Helpers
const toast = document.getElementById("toast");
const toastMsg = document.getElementById("toast-message");

function showToast(message, type = "success") {
  if (!toast || !toastMsg) return;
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

// Notify user on load that the transaction was cancelled
window.addEventListener("DOMContentLoaded", () => {
  showToast("Transaction cancelled", "error");
});
