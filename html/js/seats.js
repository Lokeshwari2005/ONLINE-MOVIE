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

const movie = JSON.parse(sessionStorage.getItem("selectedMovie"));
const show = JSON.parse(sessionStorage.getItem("selectedShow"));
if (!show) {
  window.location.href = "home.html";
}

document.getElementById("movie-title").innerText = movie.movie_name;
document.getElementById("show-details").innerText = `${show.screen_name} • ${show.show_time.substring(0, 5)} • Base Price: ₹${show.ticket_price}`;

let selectedSeats = [];
let seatsList = [];

async function fetchSeats() {
  try {
    const res = await fetch(`${API_BASE}/seats`);
    const data = await res.json();
    if (data.success) {
      seatsList = data.seats.filter(s => s.show_id === show.show_id);
      renderSeatsGrid(seatsList);
    }
  } catch (err) {
    console.error(err);
  }
}

function getSeatPrice(type) {
  const base = parseFloat(show.ticket_price);
  if (type === "Gold") return base + 30;
  if (type === "Platinum") return base + 70;
  return base;
}

function renderSeatsGrid(seats) {
  const grid = document.getElementById("seats-grid");
  grid.innerHTML = "";

  const byRow = seats.reduce((acc, s) => {
    const r = s.seat_number.charAt(0);
    if (!acc[r]) acc[r] = [];
    acc[r].push(s);
    return acc;
  }, {});

  Object.keys(byRow).forEach(row => {
    byRow[row].sort((a, b) => {
      return parseInt(a.seat_number.substring(1)) - parseInt(b.seat_number.substring(1));
    });
  });

  Object.entries(byRow).forEach(([rowLabel, rowSeats]) => {
    const rowDiv = document.createElement("div");
    rowDiv.style.display = "flex";
    rowDiv.style.alignItems = "center";
    rowDiv.style.gap = "24px";

    rowDiv.innerHTML = `<span style="width: 20px; font-weight: 700; color: var(--text-muted); font-size: 1.1rem;">${rowLabel}</span>`;

    const seatsContainer = document.createElement("div");
    seatsContainer.style.display = "flex";
    seatsContainer.style.gap = "10px";

    rowSeats.forEach(seat => {
      const btn = document.createElement("div");
      btn.style.width = "36px";
      btn.style.height = "36px";
      btn.style.borderRadius = "8px";
      btn.style.display = "flex";
      btn.style.alignItems = "center";
      btn.style.justifyContent = "center";
      btn.style.fontSize = "0.8rem";
      btn.style.fontWeight = "700";
      btn.innerText = seat.seat_number.substring(1);

      let color = "#06b6d4"; // Silver
      if (seat.seat_type === "Gold") color = "#fbbf24";
      if (seat.seat_type === "Platinum") color = "#c084fc";

      const isBooked = seat.status === "Booked";
      if (isBooked) {
        btn.style.background = "#1f2937";
        btn.style.color = "#4b5563";
        btn.innerText = "✖";
        btn.style.cursor = "not-allowed";
      } else {
        btn.style.border = `1px solid ${color}`;
        btn.style.background = "rgba(255, 255, 255, 0.02)";
        btn.style.color = "#fff";
        btn.style.cursor = "pointer";

        btn.addEventListener("click", () => {
          const idx = selectedSeats.findIndex(s => s.seat_id === seat.seat_id);
          if (idx !== -1) {
            // Deselect
            selectedSeats.splice(idx, 1);
            btn.style.background = "rgba(255, 255, 255, 0.02)";
            btn.style.border = `1px solid ${color}`;
            btn.style.color = "#fff";
            btn.style.boxShadow = "none";
          } else {
            // Select
            selectedSeats.push(seat);
            btn.style.background = "var(--success)";
            btn.style.border = "none";
            btn.style.color = "#080710";
            btn.style.boxShadow = "0 0 15px var(--success)";
          }
          updateSummary();
        });
      }

      seatsContainer.appendChild(btn);
    });

    rowDiv.appendChild(seatsContainer);
    rowDiv.innerHTML += `<span style="width: 20px; font-weight: 700; color: var(--text-muted); font-size: 1.1rem;">${rowLabel}</span>`;
    grid.appendChild(rowDiv);
  });
}

function updateSummary() {
  const panel = document.getElementById("summary-panel");
  if (selectedSeats.length === 0) {
    panel.style.display = "none";
    return;
  }

  panel.style.display = "flex";
  document.getElementById("selected-seats-text").innerText = selectedSeats.map(s => s.seat_number).join(", ");
  
  const total = selectedSeats.reduce((sum, s) => sum + getSeatPrice(s.seat_type), 0);
  document.getElementById("total-seat-price").innerText = `₹${total.toFixed(2)}`;
}

document.getElementById("book-seats-btn").addEventListener("click", () => {
  if (selectedSeats.length === 0) return;
  sessionStorage.setItem("selectedSeats", JSON.stringify(selectedSeats));
  window.location.href = "snacks.html";
});

fetchSeats();
