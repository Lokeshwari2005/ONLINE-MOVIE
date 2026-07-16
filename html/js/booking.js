const API_BASE = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.protocol === "file:"
  ? "http://localhost:5000"
  : "https://online-movie-five.vercel.app";

// Auth Check
const user = JSON.parse(localStorage.getItem("user"));
if (user) {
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
if (!movie) {
  window.location.href = "home.html";
}

const MOVIE_DETAILS_MAP = {
  "katta kusthi": {
    cast: [
      { name: "Vishnu Vishal", role: "Veera (Wrestler)" },
      { name: "Aishwarya Lekshmi", role: "Keerthi (Wrestler)" },
      { name: "Karunas", role: "Veera's Uncle" },
      { name: "Redin Kingsley", role: "Temple Priest" }
    ],
    reviews: [
      { user: "Kathir V.", rating: 5, comment: "Absolutely hilarious sports drama! The wrestling choreography and family comedy were top notch." },
      { user: "Anjali S.", rating: 4, comment: "Great movie with a strong message about equality in marriage. Loved Aishwarya's performance!" }
    ]
  },
  "gatta kusthi": {
    cast: [
      { name: "Vishnu Vishal", role: "Veera (Wrestler)" },
      { name: "Aishwarya Lekshmi", role: "Keerthi (Wrestler)" },
      { name: "Karunas", role: "Veera's Uncle" },
      { name: "Redin Kingsley", role: "Temple Priest" }
    ],
    reviews: [
      { user: "Kathir V.", rating: 5, comment: "Absolutely hilarious sports drama! The wrestling choreography and family comedy were top notch." },
      { user: "Anjali S.", rating: 4, comment: "Great movie with a strong message about equality in marriage. Loved Aishwarya's performance!" }
    ]
  },
  "karuppu": {
    cast: [
      { name: "Suriya", role: "Guardian Lawyer" },
      { name: "Trisha Krishnan", role: "District Collector" },
      { name: "RJ Balaji", role: "Temple Priest" },
      { name: "Indrans", role: "Village Elder" }
    ],
    reviews: [
      { user: "Suresh Kumar", rating: 5, comment: "Suriya's screen presence as Karuppu is spellbinding. The cinematography and local folklore are superb." },
      { user: "Priya Dharshini", rating: 4, comment: "A gripping thriller with spiritual elements. RJ Balaji's direction has improved significantly!" }
    ]
  },
  "varisu": {
    cast: [
      { name: "Thalapathy Vijay", role: "Vijay Rajendran" },
      { name: "Rashmika Mandanna", role: "Divya" },
      { name: "R. Sarathkumar", role: "Rajendran (Father)" },
      { name: "Srikanth", role: "Elder Brother" }
    ],
    reviews: [
      { user: "Vignesh K.", rating: 4, comment: "Pure family entertainer! Vijay's comedy timing and energetic dance numbers are the highlight." },
      { user: "Meera Nair", rating: 3, comment: "Good family drama but the screenplay felt a bit long and predictable in the second half." }
    ]
  },
  "don": {
    cast: [
      { name: "Sivakarthikeyan", role: "Chakravarthi" },
      { name: "Priyanka Mohan", role: "Angayarkanni" },
      { name: "S. J. Suryah", role: "Bhoominathan (Principal)" },
      { name: "Samuthirakani", role: "Chakravarthi's Father" }
    ],
    reviews: [
      { user: "Arun Prasath", rating: 5, comment: "Felt extremely nostalgic! The college comedy is super funny and the emotional climax was beautiful." },
      { user: "Deepika R.", rating: 4, comment: "S. J. Suryah stole the show as the strict principal. Hilarious face-offs between him and SK!" }
    ]
  }
};

// Set text fields
document.getElementById("movie-poster").src = movie.poster;
document.getElementById("movie-rating-badge").innerText = movie.rating;
document.getElementById("movie-genre-badge").innerText = movie.genre;
document.getElementById("movie-title").innerText = movie.movie_name;
document.getElementById("movie-desc").innerText = movie.description;
document.getElementById("movie-lang").innerText = movie.language;
document.getElementById("movie-duration").innerText = movie.duration;

// Load cast and reviews
const key = movie.movie_name.toLowerCase();
const details = MOVIE_DETAILS_MAP[key] || { cast: [], reviews: [] };

// Cast list
const castContainer = document.getElementById("cast-list");
details.cast.forEach(actor => {
  const row = document.createElement("div");
  row.style.display = "flex";
  row.style.alignItems = "center";
  row.style.gap = "14px";
  row.innerHTML = `
    <div style="width: 44px; height: 44px; borderRadius: 50%; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border-glass); display: flex; align-items: center; justify-content: center; color: var(--primary); fontWeight: 700;">
      ${actor.name.charAt(0)}
    </div>
    <div>
      <h5 style="font-size: 0.95rem; fontWeight: 600; color: #fff;">${actor.name}</h5>
      <p style="font-size: 0.8rem; color: var(--text-secondary); marginTop: 2px;">${actor.role}</p>
    </div>
  `;
  castContainer.appendChild(row);
});

// Reviews list
const reviewsContainer = document.getElementById("reviews-list");
function renderReviews(list) {
  reviewsContainer.innerHTML = "";
  if (list.length === 0) {
    reviewsContainer.innerHTML = `<p style="color: var(--text-secondary); font-size: 0.9rem;">No reviews written yet.</p>`;
    return;
  }
  list.forEach(review => {
    const div = document.createElement("div");
    div.style.padding = "16px";
    div.style.borderRadius = "12px";
    div.style.background = "rgba(255, 255, 255, 0.015)";
    div.style.border = "1px solid var(--border-glass)";
    div.style.marginBottom = "10px";

    let stars = "";
    for (let i = 0; i < 5; i++) {
      stars += `<span style="color: ${i < review.rating ? '#fbbf24' : '#4b5563'}; font-size: 12px; margin-right: 2px;">★</span>`;
    }

    div.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 0.9rem; fontWeight: 700; color: #fff;">${review.user}</span>
        <div>${stars}</div>
      </div>
      <p style="color: var(--text-secondary); font-size: 0.85rem; marginTop: 8px; line-height: 1.5;">"${review.comment}"</p>
    `;
    reviewsContainer.appendChild(div);
  });
}

renderReviews(details.reviews);

// Review submit
document.getElementById("review-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const reviewer = document.getElementById("reviewer-name").value;
  const rating = parseInt(document.getElementById("review-rating").value);
  const comment = document.getElementById("review-comment").value;

  details.reviews.unshift({ user: reviewer, rating, comment });
  renderReviews(details.reviews);

  document.getElementById("reviewer-name").value = "";
  document.getElementById("review-comment").value = "";
});

// Fetch shows
let selectedShow = null;
async function fetchShows() {
  try {
    const res = await fetch(`${API_BASE}/shows`);
    const data = await res.json();
    if (data.success) {
      const movieShows = data.shows.filter(
        sh => sh.movie_name.toLowerCase() === movie.movie_name.toLowerCase()
      );
      renderShows(movieShows);
    }
  } catch (err) {
    console.error(err);
  }
}

function renderShows(showList) {
  const container = document.getElementById("shows-container");
  container.innerHTML = "";

  if (showList.length === 0) {
    container.innerHTML = `<div class="glass-card" style="padding: 24px; text-align: center; color: var(--text-secondary);">No active shows found.</div>`;
    return;
  }

  // Group shows by date
  const grouped = showList.reduce((acc, sh) => {
    const d = sh.show_date.split("T")[0];
    if (!acc[d]) acc[d] = [];
    acc[d].push(sh);
    return acc;
  }, {});

  Object.entries(grouped).forEach(([date, dateShows]) => {
    const section = document.createElement("div");
    section.style.display = "flex";
    section.style.flexDirection = "column";
    section.style.gap = "12px";

    const dObj = new Date(date);
    const formattedDate = dObj.toLocaleDateString("en-US", { weekday: 'short', month: 'short', day: 'numeric' });

    section.innerHTML = `<h4 style="font-size: 0.95rem; color: var(--text-secondary); fontWeight: 600;">${formattedDate}</h4>`;

    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.gap = "12px";
    row.style.flexWrap = "wrap";

    dateShows.forEach(sh => {
      const [hours, minutes] = sh.show_time.split(":");
      const hr = parseInt(hours);
      const formattedTime = `${hr % 12 || 12}:${minutes} ${hr >= 12 ? 'PM' : 'AM'}`;

      const btn = document.createElement("div");
      btn.className = "glass-panel";
      btn.style.padding = "16px 20px";
      btn.style.borderRadius = "12px";
      btn.style.cursor = "pointer";
      btn.style.display = "flex";
      btn.style.flexDirection = "column";
      btn.style.alignItems = "center";
      btn.style.gap = "4px";
      btn.style.minWidth = "120px";
      btn.innerHTML = `
        <span style="font-size: 1.05rem; fontWeight: 700; color: #fff;">${formattedTime}</span>
        <span style="font-size: 0.8rem; color: var(--text-muted);">${sh.screen_name}</span>
        <span style="font-size: 0.85rem; fontWeight: 600; color: var(--success); marginTop: 4px;">₹${sh.ticket_price}</span>
      `;

      btn.addEventListener("click", () => {
        // Deselect previous
        document.querySelectorAll(".shows-active").forEach(el => {
          el.style.border = "1px solid var(--border-glass)";
          el.style.background = "var(--bg-card)";
          el.className = "glass-panel";
        });

        btn.style.border = "1.5px solid var(--primary)";
        btn.style.background = "rgba(124, 58, 237, 0.1)";
        btn.className = "glass-panel shows-active";

        selectedShow = sh;
        document.getElementById("next-btn").style.display = "block";
      });

      row.appendChild(btn);
    });

    section.appendChild(row);
    container.appendChild(section);
  });
}

document.getElementById("next-btn").addEventListener("click", () => {
  if (!selectedShow) return;
  sessionStorage.setItem("selectedShow", JSON.stringify(selectedShow));
  window.location.href = "seats.html";
});

fetchShows();
