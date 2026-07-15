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

const bookingResult = JSON.parse(sessionStorage.getItem("bookingResult"));
if (!bookingResult) {
  window.location.href = "home.html";
}

// Deconstruct
const {
  bookingId,
  movie,
  show,
  seats,
  snacks,
  grandTotal,
  paymentMethod,
  transactionId
} = bookingResult;

// Format date
const d = new Date(show.show_date);
const dateStr = d.toLocaleDateString("en-US", { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

// Set UI details
document.getElementById("ticket-genre").innerText = movie.genre;
document.getElementById("ticket-movie-name").innerText = movie.movie_name;
document.getElementById("ticket-duration").innerText = `${movie.language} • ${movie.duration}`;
document.getElementById("ticket-date").innerText = dateStr;
document.getElementById("ticket-time").innerText = show.show_time.substring(0, 5);
document.getElementById("ticket-screen").innerText = show.screen_name;
document.getElementById("ticket-seats").innerText = seats.map(s => s.seat_number).join(", ");
document.getElementById("ticket-booking-id").innerText = `#000${bookingId}`;
document.getElementById("ticket-tx-id").innerText = transactionId;
document.getElementById("ticket-pay-method").innerText = paymentMethod;
document.getElementById("ticket-total").innerText = `₹${grandTotal.toFixed(2)}`;

// Snacks
if (snacks && snacks.length > 0) {
  document.getElementById("ticket-snacks-container").style.display = "flex";
  const list = document.getElementById("ticket-snacks-list");
  list.innerHTML = "";
  snacks.forEach(item => {
    const sub = parseFloat(item.price) * item.quantity;
    const div = document.createElement("div");
    div.style.display = "flex";
    div.style.justifyContent = "space-between";
    div.style.fontSize = "0.85rem";
    div.innerHTML = `
      <span style="color: var(--text-secondary);">${item.snack_name} (x${item.quantity})</span>
      <span style="font-weight: 600; color: #fff;">₹${sub.toFixed(2)}</span>
    `;
    list.appendChild(div);
  });
} else {
  // If no snacks were purchased during ticketing, show the add snacks prompt
  const addSnacksPrompt = document.getElementById("ticket-add-snacks-prompt");
  if (addSnacksPrompt) {
    addSnacksPrompt.style.display = "flex";
  }

  const addSnacksBtn = document.getElementById("ticket-add-snacks-btn");
  if (addSnacksBtn) {
    addSnacksBtn.addEventListener("click", () => {
      // Clear normal flow session keys to prevent overlap
      sessionStorage.removeItem("selectedMovie");
      sessionStorage.removeItem("selectedShow");
      sessionStorage.removeItem("selectedSeats");
      sessionStorage.removeItem("snacksCart");

      // Save selected booking details for adding snacks
      sessionStorage.setItem("addSnacksBookingId", bookingId);
      sessionStorage.setItem("addSnacksMovieName", movie.movie_name);
      sessionStorage.setItem("addSnacksSeats", JSON.stringify(seats));
      sessionStorage.setItem("addSnacksShow", JSON.stringify({
        screen_name: show.screen_name,
        show_time: show.show_time,
        show_date: show.show_date,
        ticket_price: show.ticket_price
      }));

      window.location.href = "snacks.html";
    });
  }
}

// QR grid generator
const qr = document.getElementById("qr-mock");
for (let i = 0; i < 49; i++) {
  const block = document.createElement("div");
  block.style.width = "14px";
  block.style.height = "14px";
  block.style.background = (i % 3 === 0 || i % 7 === 0 || (i > 10 && i < 20) || i === 0 || i === 6 || i === 42 || i === 48) ? "#080711" : "#fff";
  qr.appendChild(block);
}
