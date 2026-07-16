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

if (addSnacksBookingId) {
  const movieName = sessionStorage.getItem("addSnacksMovieName");
  movie = { movie_name: movieName };
  selectedSeats = JSON.parse(sessionStorage.getItem("addSnacksSeats")) || [];
  show = JSON.parse(sessionStorage.getItem("addSnacksShow")) || {};
  
  // Set back link to profile page
  const backBtn = document.querySelector(".btn-secondary[href='seats.html']");
  if (backBtn) {
    backBtn.setAttribute("href", "profile.html");
    backBtn.innerHTML = "← Back to Profile";
  }

  // Update Path summary bar
  document.getElementById("path-summary").innerText = `Adding Snacks to Booking #000${addSnacksBookingId} (${movieName})`;
  
  // Update skip button to Cancel
  const skipBtn = document.getElementById("skip-btn");
  if (skipBtn) {
    skipBtn.innerText = "Cancel Adding";
  }
} else {
  if (!selectedSeats || selectedSeats.length === 0) {
    window.location.href = "home.html";
  }
  document.getElementById("path-summary").innerText = `${movie.movie_name} • Seats: ${selectedSeats.map(s => s.seat_number).join(", ")}`;
}

let cart = []; // { snack_id, snack_name, price, quantity }
let snacksMenu = [];

async function fetchSnacks() {
  try {
    const res = await fetch(`${API_BASE}/snacks`);
    const data = await res.json();
    if (data.success) {
      snacksMenu = data.snacks;
      renderMenu(snacksMenu);
    }
  } catch (err) {
    console.error(err);
  }
}

function renderMenu(list) {
  const grid = document.getElementById("snacks-grid");
  grid.innerHTML = "";

  list.forEach(snack => {
    const card = document.createElement("div");
    card.className = "glass-card";
    card.style.display = "flex";
    card.style.flexDirection = "column";
    card.style.padding = "16px";
    card.style.borderRadius = "16px";
    card.style.alignItems = "center";
    card.style.textAlign = "center";

    card.innerHTML = `
      <div style="width: 100%; height: 120px; borderRadius: 10px; background: rgba(255, 255, 255, 0.02); border: 1px solid var(--border-glass); display: flex; align-items: center; justify-content: center; overflow: hidden; margin-bottom: 12px;">
        <img src="${snack.image}" alt="${snack.snack_name}" style="width: 100%; height: 100%; object-fit: cover;">
      </div>
      <h4 style="font-size: 1rem; font-weight: 700; min-height: 2.4em; display: flex; align-items: center; justify-content: center;">${snack.snack_name}</h4>
      <span style="font-size: 1.1rem; font-weight: 700; color: var(--success); margin: 8px 0;">₹${parseFloat(snack.price).toFixed(2)}</span>
      <div id="qty-container-${snack.snack_id}" style="width: 100%; margin-top: auto; display: flex; justify-content: center;">
        <button class="btn-secondary add-btn" style="width: 100%; padding: 8px 16px; font-size: 0.85rem; border-radius: 8px;">+ Add</button>
      </div>
    `;

    const addBtn = card.querySelector(".add-btn");
    addBtn.addEventListener("click", () => {
      addToCart(snack);
    });

    grid.appendChild(card);
  });
}

function addToCart(snack) {
  const existing = cart.find(item => item.snack_id === snack.snack_id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...snack, quantity: 1 });
  }
  updateCartUI();
}

function changeQty(snackId, change) {
  const idx = cart.findIndex(item => item.snack_id === snackId);
  if (idx !== -1) {
    cart[idx].quantity += change;
    if (cart[idx].quantity <= 0) {
      cart.splice(idx, 1);
    }
  }
  updateCartUI();
}

function updateCartUI() {
  // 1. Update Menu grid controls
  snacksMenu.forEach(snack => {
    const container = document.getElementById(`qty-container-${snack.snack_id}`);
    if (!container) return;

    const cartItem = cart.find(item => item.snack_id === snack.snack_id);
    if (cartItem && cartItem.quantity > 0) {
      container.innerHTML = `
        <div style="display: flex; align-items: center; gap: 14px;">
          <button class="btn-secondary minus-btn" style="width: 30px; height: 30px; border-radius: 50%; padding: 0; display: flex; align-items: center; justify-content: center;">-</button>
          <span style="font-weight: 700; font-size: 1.05rem;">${cartItem.quantity}</span>
          <button class="btn-secondary plus-btn" style="width: 30px; height: 30px; border-radius: 50%; padding: 0; display: flex; align-items: center; justify-content: center;">+</button>
        </div>
      `;
      container.querySelector(".minus-btn").addEventListener("click", () => changeQty(snack.snack_id, -1));
      container.querySelector(".plus-btn").addEventListener("click", () => changeQty(snack.snack_id, 1));
    } else {
      container.innerHTML = `<button class="btn-secondary add-btn" style="width: 100%; padding: 8px 16px; font-size: 0.85rem; border-radius: 8px;">+ Add</button>`;
      container.querySelector(".add-btn").addEventListener("click", () => addToCart(snack));
    }
  });

  // 2. Update Sidebar list
  const cartList = document.getElementById("cart-list");
  cartList.innerHTML = "";

  if (cart.length === 0) {
    cartList.innerHTML = `<p style="color: var(--text-muted); font-size: 0.9rem; text-align: center; padding: 20px 0;">No snacks selected.</p>`;
    document.getElementById("snacks-total").innerText = "₹0.00";
    return;
  }

  let total = 0;
  cart.forEach(item => {
    const sub = parseFloat(item.price) * item.quantity;
    total += sub;

    const div = document.createElement("div");
    div.style.display = "flex";
    div.style.justifyContent = "space-between";
    div.style.alignItems = "center";
    div.style.fontSize = "0.9rem";
    div.innerHTML = `
      <div>
        <span style="font-weight: 600; color: #fff;">${item.snack_name}</span>
        <p style="color: var(--text-secondary); font-size: 0.8rem; margin-top: 2px;">${item.quantity} x ₹${parseFloat(item.price).toFixed(2)}</p>
      </div>
      <span style="font-weight: 700; color: #fff;">₹${sub.toFixed(2)}</span>
    `;
    cartList.appendChild(div);
  });

  document.getElementById("snacks-total").innerText = `₹${total.toFixed(2)}`;
}

function proceedToCheckout() {
  sessionStorage.setItem("snacksCart", JSON.stringify(cart));
  window.location.href = "checkout.html";
}

document.getElementById("skip-btn").addEventListener("click", () => {
  if (addSnacksBookingId) {
    sessionStorage.removeItem("addSnacksBookingId");
    sessionStorage.removeItem("addSnacksMovieName");
    sessionStorage.removeItem("addSnacksSeats");
    sessionStorage.removeItem("addSnacksShow");
    window.location.href = "profile.html";
  } else {
    sessionStorage.setItem("snacksCart", JSON.stringify([]));
    window.location.href = "checkout.html";
  }
});

document.getElementById("next-btn").addEventListener("click", proceedToCheckout);
document.getElementById("sidebar-next-btn").addEventListener("click", proceedToCheckout);

fetchSnacks();
