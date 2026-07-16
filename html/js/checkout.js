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

const addSnacksBookingId = sessionStorage.getItem("addSnacksBookingId");

let movie = JSON.parse(sessionStorage.getItem("selectedMovie"));
let show = JSON.parse(sessionStorage.getItem("selectedShow"));
let selectedSeats = JSON.parse(sessionStorage.getItem("selectedSeats"));
const snacksCart = JSON.parse(sessionStorage.getItem("snacksCart")) || [];

if (addSnacksBookingId) {
  const movieName = sessionStorage.getItem("addSnacksMovieName");
  movie = { movie_name: movieName };
  selectedSeats = JSON.parse(sessionStorage.getItem("addSnacksSeats")) || [];
  show = JSON.parse(sessionStorage.getItem("addSnacksShow")) || {};
  
  // Set back link to snacks page
  const backBtn = document.querySelector(".btn-secondary[href='snacks.html']");
  if (backBtn) {
    backBtn.setAttribute("href", "snacks.html");
  }
} else {
  if (!selectedSeats || selectedSeats.length === 0) {
    window.location.href = "home.html";
  }
}

// Set UI elements
if (addSnacksBookingId) {
  document.getElementById("summary-movie").innerText = `Add Snacks (Booking #000${addSnacksBookingId})`;
  document.getElementById("summary-details").innerText = `${show.screen_name} • ${show.show_time.substring(0, 5)} • Seat: ${selectedSeats.map(s => s.seat_number).join(", ")}`;
} else {
  document.getElementById("summary-movie").innerText = movie.movie_name;
  document.getElementById("summary-details").innerText = `${show.screen_name} • ${show.show_time.substring(0, 5)} • Seats: ${selectedSeats.map(s => s.seat_number).join(", ")}`;
}

let appliedOffer = null;
let studentVerified = false;
let offersList = [];

// Calculate totals
function getSeatPriceModifier(type) {
  if (type === "Gold") return 30;
  if (type === "Platinum") return 70;
  return 0;
}

const ticketBasePrice = addSnacksBookingId ? 0 : parseFloat(show.ticket_price);
const seatTotal = addSnacksBookingId ? 0 : selectedSeats.reduce((sum, s) => sum + ticketBasePrice + getSeatPriceModifier(s.seat_type), 0);
const snacksTotal = snacksCart.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);
const subtotal = seatTotal + snacksTotal;

function updateSummaryUI() {
  if (addSnacksBookingId) {
    document.getElementById("ticket-count-text").innerText = "Ticket Price (Already Paid)";
    document.getElementById("summary-ticket-price").innerText = "₹0.00";
  } else {
    document.getElementById("ticket-count-text").innerText = `Ticket Price (${selectedSeats.length} Seat${selectedSeats.length > 1 ? 's' : ''})`;
    document.getElementById("summary-ticket-price").innerText = `₹${seatTotal.toFixed(2)}`;
  }

  if (snacksTotal > 0) {
    document.getElementById("summary-snacks-row").style.display = "flex";
    document.getElementById("summary-snacks-price").innerText = `₹${snacksTotal.toFixed(2)}`;
  }

  let discount = 0;
  if (appliedOffer) {
    discount = (seatTotal * appliedOffer.discount_percent) / 100;
    document.getElementById("summary-discount-row").style.display = "flex";
    document.getElementById("discount-label-text").innerText = `Discount (${appliedOffer.offer_name})`;
    document.getElementById("summary-discount-price").innerText = `-₹${discount.toFixed(2)}`;
  } else {
    document.getElementById("summary-discount-row").style.display = "none";
  }

  const grandTotal = subtotal - discount;
  document.getElementById("summary-grand-total").innerText = `₹${grandTotal.toFixed(2)}`;
  document.getElementById("pay-submit-btn").innerText = `Pay ₹${grandTotal.toFixed(2)} & Confirm Booking`;
}

async function fetchOffers() {
  try {
    const res = await fetch(`${API_BASE}/offers`);
    const data = await res.json();
    if (data.success) {
      offersList = data.offers;
      renderOffers(offersList);
    }
  } catch (err) {
    console.error(err);
  }
}

function renderOffers(offers) {
  const container = document.getElementById("offers-list");
  container.innerHTML = "";

  offers.forEach(offer => {
    const isApplied = appliedOffer && appliedOffer.offer_id === offer.offer_id;
    const isStudent = offer.offer_type === "Student Discount";

    const div = document.createElement("div");
    div.className = "glass-panel";
    div.style.padding = "16px 20px";
    div.style.borderRadius = "12px";
    div.style.display = "flex";
    div.style.justifyContent = "space-between";
    div.style.alignItems = "center";
    
    if (isApplied) {
      div.style.border = "1.5px solid var(--primary)";
      div.style.background = "rgba(124, 58, 237, 0.05)";
    }

    div.innerHTML = `
      <div style="flex:1;">
        <div style="display:flex; align-items:center; gap:10px;">
          <span style="font-weight:700; color:#fff;">${offer.offer_name}</span>
          <span class="badge badge-success">${offer.discount_percent}% OFF</span>
        </div>
        <p style="color:var(--text-secondary); font-size:0.85rem; margin-top:6px;">${offer.description}</p>
      </div>
      <div>
        <button class="btn-${isApplied ? 'secondary' : 'primary'} offer-btn" style="padding: 8px 14px; font-size: 0.8rem; border-radius: 8px;">
          ${isApplied ? 'Remove' : 'Apply'}
        </button>
      </div>
    `;

    const offerBtn = div.querySelector(".offer-btn");
    offerBtn.addEventListener("click", () => {
      if (isApplied) {
        appliedOffer = null;
      } else {
        if (isStudent && !studentVerified) {
          alert("Please verify your student ID card first to unlock this offer!");
          return;
        }
        appliedOffer = offer;
      }
      renderOffers(offersList);
      updateSummaryUI();
    });

    container.appendChild(div);
  });
}

// Student ID Verification submission
document.getElementById("student-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const college = document.getElementById("college-input").value;
  try {
    const res = await fetch(`${API_BASE}/student-verification`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: user.user_id,
        college_name: college,
        id_card_image: "student_id_card.jpg"
      })
    });
    const data = await res.json();
    if (data.success) {
      studentVerified = true;
      document.getElementById("student-form").style.display = "none";
      document.getElementById("verification-status").style.display = "flex";

      // Auto-apply Student Offer
      const studOffer = offersList.find(o => o.offer_type === "Student Discount");
      if (studOffer) {
        appliedOffer = studOffer;
        renderOffers(offersList);
        updateSummaryUI();
      }
    }
  } catch (err) {
    console.error(err);
  }
});

// Payment method selector
let currentPaymentMethod = "UPI";
const upiBtn = document.getElementById("pay-upi-btn");
const cardBtn = document.getElementById("pay-card-btn");
const upiContainer = document.getElementById("upi-input-container");
const cardContainer = document.getElementById("card-input-container");
const upiInput = document.getElementById("upi-input");
const cardNumInput = document.getElementById("card-num-input");
const cardExpInput = document.getElementById("card-exp-input");
const cardCvvInput = document.getElementById("card-cvv-input");

upiBtn.addEventListener("click", () => {
  currentPaymentMethod = "UPI";
  upiBtn.style.border = "1.5px solid var(--primary)";
  upiBtn.style.color = "#fff";
  cardBtn.style.border = "1px solid var(--border-glass)";
  cardBtn.style.color = "var(--text-secondary)";
  
  upiContainer.style.display = "flex";
  cardContainer.style.display = "none";
  upiInput.required = true;
  cardNumInput.required = false;
  cardExpInput.required = false;
  cardCvvInput.required = false;
});

cardBtn.addEventListener("click", () => {
  currentPaymentMethod = "Credit Card";
  cardBtn.style.border = "1.5px solid var(--primary)";
  cardBtn.style.color = "#fff";
  upiBtn.style.border = "1px solid var(--border-glass)";
  upiBtn.style.color = "var(--text-secondary)";

  upiContainer.style.display = "none";
  cardContainer.style.display = "flex";
  upiInput.required = false;
  cardNumInput.required = true;
  cardExpInput.required = true;
  cardCvvInput.required = true;
});

// Helper to release seats and cancel bookings if payment fails or is aborted
async function cancelCreatedBookings(bookingIds) {
  try {
    const promises = bookingIds.map(id => 
      fetch(`${API_BASE}/bookings/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ booking_id: id })
      })
    );
    await Promise.all(promises);
  } catch (err) {
    console.error("Failed to revert bookings:", err);
  }
}

// Payment Form Submission and Bookings Loop
document.getElementById("payment-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  document.getElementById("pay-submit-btn").innerText = "Processing Transaction...";
  document.getElementById("pay-submit-btn").disabled = true;

  let createdBookingIds = [];

  try {
    let primaryBookingId;

    if (addSnacksBookingId) {
      primaryBookingId = parseInt(addSnacksBookingId);
    } else {
      // 1. Loop and book all selected seats in parallel
      const bookingPromises = selectedSeats.map(async (seat) => {
        const modifier = getSeatPriceModifier(seat.seat_type);
        const seatAmount = ticketBasePrice + modifier;
        const seatShare = seatAmount / seatTotal;
        const seatDiscount = appliedOffer ? (seatTotal * appliedOffer.discount_percent / 100) * seatShare : 0;
        const seatFinalAmount = seatAmount - seatDiscount;

        const res = await fetch(`${API_BASE}/bookings`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_id: user.user_id,
            show_id: show.show_id,
            seat_id: seat.seat_id,
            total_tickets: 1,
            total_amount: seatFinalAmount.toFixed(2)
          })
        });
        const data = await res.json();
        if (!data.success) {
          throw new Error(data.message || "Booking failed");
        }
        return data.booking_id;
      });

      createdBookingIds = await Promise.all(bookingPromises);
      primaryBookingId = createdBookingIds[0];
    }

    // 2. Submit snack orders if any
    if (snacksCart.length > 0) {
      const snacksBody = snacksCart.map(item => ({
        booking_id: primaryBookingId,
        snack_id: item.snack_id,
        quantity: item.quantity,
        total: (parseFloat(item.price) * item.quantity).toFixed(2)
      }));

      await fetch(`${API_BASE}/snack-orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(snacksBody)
      });
    }

    // 3. Submit payment
    const discountAmount = appliedOffer ? (seatTotal * appliedOffer.discount_percent / 100) : 0;
    const grandTotal = subtotal - discountAmount;

    const payRes = await fetch(`${API_BASE}/payments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        booking_id: primaryBookingId,
        payment_method: currentPaymentMethod,
        transaction_id: "TXN_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
        amount: grandTotal.toFixed(2),
        payment_status: "Success"
      })
    });

    const payData = await payRes.json();
    if (payData.success) {
      if (addSnacksBookingId) {
        // Clear addSnacks session storage
        sessionStorage.removeItem("addSnacksBookingId");
        sessionStorage.removeItem("addSnacksMovieName");
        sessionStorage.removeItem("addSnacksSeats");
        sessionStorage.removeItem("addSnacksShow");
        sessionStorage.removeItem("snacksCart");

        alert("Snacks added and payment processed successfully!");
        window.location.href = "profile.html";
      } else {
        const resultObj = {
          bookingId: primaryBookingId,
          movie,
          show,
          seats: selectedSeats,
          snacks: snacksCart,
          appliedOffer,
          grandTotal,
          paymentMethod: currentPaymentMethod,
          transactionId: payData.transaction_id || "TXN_" + Date.now()
        };
        sessionStorage.setItem("bookingResult", JSON.stringify(resultObj));
        window.location.href = "ticket.html";
      }
    } else {
      if (createdBookingIds.length > 0) {
        await cancelCreatedBookings(createdBookingIds);
      }
      alert("Payment details recording failed. Redirecting to cancel page.");
      window.location.href = "cancel.html";
    }

  } catch (err) {
    console.error(err);
    if (createdBookingIds.length > 0) {
      await cancelCreatedBookings(createdBookingIds);
    }
    alert(err.message || "An error occurred during booking. Redirecting to cancel page.");
    window.location.href = "cancel.html";
  }
});

if (!addSnacksBookingId) {
  fetchOffers();
} else {
  // Hide offers and verification panels since they only apply to tickets
  const offersPanel = document.getElementById("offers-list")?.closest(".glass-panel");
  if (offersPanel) offersPanel.style.display = "none";
  const verificationPanel = document.getElementById("student-form")?.closest(".glass-panel");
  if (verificationPanel) verificationPanel.style.display = "none";
}
updateSummaryUI();
