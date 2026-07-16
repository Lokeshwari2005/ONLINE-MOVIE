const API_BASE = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.protocol === "file:"
  ? "http://localhost:5000"
  : "https://online-movie-five.vercel.app";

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

// Modal State Management
let bookingToCancel = null;

function handleCancelBooking(bookingId) {
  bookingToCancel = bookingId;
  document.getElementById("confirm-modal").style.display = "flex";
}

// Confirm Modal Buttons
document.getElementById("modal-cancel-btn").addEventListener("click", () => {
  document.getElementById("confirm-modal").style.display = "none";
  bookingToCancel = null;
});

document.getElementById("modal-confirm-btn").addEventListener("click", async () => {
  if (!bookingToCancel) return;
  
  const confirmBtn = document.getElementById("modal-confirm-btn");
  confirmBtn.innerText = "Processing...";
  confirmBtn.disabled = true;

  try {
    const res = await fetch(`${API_BASE}/bookings/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ booking_id: bookingToCancel })
    });
    const data = await res.json();
    if (data.success) {
      document.getElementById("confirm-modal").style.display = "none";
      showToast("Ticket cancelled successfully! Refund processing.");
      fetchProfileAndBookings();
    } else {
      showToast(data.message || "Cancellation failed", "error");
    }
  } catch (err) {
    console.error(err);
    showToast("Server communication error", "error");
  } finally {
    confirmBtn.innerText = "Cancel Ticket";
    confirmBtn.disabled = false;
    bookingToCancel = null;
  }
});

async function fetchProfileAndBookings() {
  try {
    // 1. Fetch Profile
    const profileRes = await fetch(`${API_BASE}/profile/${user.user_id}`);
    const profileData = await profileRes.json();
    if (profileData.success) {
      const u = profileData.user;
      document.getElementById("avatar").innerText = u.name.charAt(0).toUpperCase();
      document.getElementById("profile-name").innerText = u.name;
      document.getElementById("profile-email").innerText = u.email;
      document.getElementById("profile-phone").innerText = u.phone || "No phone added";
      document.getElementById("profile-joined").innerText = new Date(u.created_at).toLocaleDateString("en-US", { month: 'short', day: 'numeric', year: 'numeric' });
    }

    // 2. Fetch Bookings
    const bookingsRes = await fetch(`${API_BASE}/bookings/${user.user_id}`);
    const bookingsData = await bookingsRes.json();
    if (bookingsData.success) {
      renderBookings(bookingsData.bookings);
    }
  } catch (err) {
    console.error(err);
    showToast("Failed to connect to server", "error");
  }
}

function renderBookings(list) {
  const container = document.getElementById("bookings-history-list");
  container.innerHTML = "";

  if (list.length === 0) {
    container.innerHTML = `<div class="glass-card" style="padding: 48px; text-align: center; color: var(--text-secondary);">You have not booked any tickets yet.</div>`;
    return;
  }

  list.forEach(booking => {
    const div = document.createElement("div");
    div.className = "glass-panel";
    div.style.padding = "20px 24px";
    div.style.borderRadius = "16px";
    div.style.display = "flex";
    div.style.justifyContent = "space-between";
    div.style.alignItems = "center";

    const dObj = new Date(booking.show_date);
    const formattedShowDate = dObj.toLocaleDateString("en-US", { month: 'short', day: 'numeric', year: 'numeric' });

    const isCancelled = booking.booking_status === "Cancelled";
    const statusBadge = isCancelled 
      ? `<span class="badge" style="background: rgba(244, 63, 94, 0.15); color: #fb7185; border: 1px solid rgba(244, 63, 94, 0.2);">Cancelled</span>`
      : `<span class="badge badge-success">${booking.booking_status}</span>`;

    const cancelAction = isCancelled 
      ? "" 
      : `<button class="cancel-btn btn-secondary" style="padding: 6px 12px; font-size: 0.75rem; border-color: rgba(244, 63, 94, 0.3); color: #fb7185; margin-left: 8px;" data-id="${booking.booking_id}">Cancel Ticket</button>`;

    const addSnacksAction = isCancelled
      ? ""
      : `<button class="add-snacks-btn btn-primary" style="padding: 6px 12px; font-size: 0.75rem; background: linear-gradient(135deg, var(--primary), var(--secondary)); margin-left: 8px;" data-id="${booking.booking_id}">+ Add Snacks</button>`;

    div.innerHTML = `
      <div style="display: flex; gap: 20px; align-items: center;">
        <div style="width: 50px; height: 50px; borderRadius: 10px; background: rgba(124, 58, 237, 0.15); border: 1px solid var(--border-glass); display: flex; align-items: center; justify-content: center; fontSize: 1.4rem;">
          🎬
        </div>
        <div>
          <h4 style="font-size: 1.1rem; font-weight: 700; color: #fff;">${booking.movie_name}</h4>
          <p style="color: var(--text-secondary); font-size: 0.85rem; margin-top: 4px;">
            ${booking.theatre_name} • ${booking.screen_name} • Seat ${booking.seat_number} (${booking.seat_type})
          </p>
        </div>
      </div>
      <div style="text-align: right; display: flex; flex-direction: column; gap: 8px; align-items: flex-end;">
        <span style="font-size: 0.85rem; color: var(--text-secondary);">${formattedShowDate} at ${booking.show_time.substring(0, 5)}</span>
        <div style="display: flex; gap: 10px; align-items: center; justify-content: flex-end; flex-wrap: wrap;">
          <span style="font-size: 1rem; font-weight: 700; color: var(--success); margin-right: 4px;">₹${parseFloat(booking.total_amount).toFixed(2)}</span>
          ${statusBadge}
          ${addSnacksAction}
          ${cancelAction}
        </div>
      </div>
    `;

    if (!isCancelled) {
      const cancelBtn = div.querySelector(".cancel-btn");
      cancelBtn.addEventListener("click", () => {
        handleCancelBooking(booking.booking_id);
      });

      const addSnacksBtn = div.querySelector(".add-snacks-btn");
      addSnacksBtn.addEventListener("click", () => {
        // Clear normal flow session keys to prevent overlap
        sessionStorage.removeItem("selectedMovie");
        sessionStorage.removeItem("selectedShow");
        sessionStorage.removeItem("selectedSeats");
        sessionStorage.removeItem("snacksCart");

        // Save selected booking details for adding snacks
        sessionStorage.setItem("addSnacksBookingId", booking.booking_id);
        sessionStorage.setItem("addSnacksMovieName", booking.movie_name);
        sessionStorage.setItem("addSnacksSeats", JSON.stringify([{ seat_number: booking.seat_number }]));
        sessionStorage.setItem("addSnacksShow", JSON.stringify({
          screen_name: booking.screen_name,
          show_time: booking.show_time,
          show_date: booking.show_date,
          ticket_price: booking.ticket_price
        }));

        window.location.href = "snacks.html";
      });
    }

    container.appendChild(div);
  });
}

fetchProfileAndBookings();
