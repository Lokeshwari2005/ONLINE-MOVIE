const API_BASE = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.protocol === "file:"
  ? "http://localhost:5000"
  : "https://online-movie-five.vercel.app";
let movies = [];

// Auth Check
const user = JSON.parse(localStorage.getItem("user"));
if (user) {
  document.getElementById("user-display").innerText = user.name;
  const logoutBtn = document.getElementById("logout-btn");
  logoutBtn.style.display = "block";
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("user");
    window.location.reload();
  });
}

async function fetchMovies() {
  try {
    const res = await fetch(`${API_BASE}/movies`);
    const data = await res.json();
    if (data.success) {
      movies = data.movies;
      populateFilters(movies);
      renderMovies(movies);
      renderHero(movies[0]);
    }
  } catch (err) {
    console.error(err);
  }
}

function renderHero(movie) {
  if (!movie) return;
  document.getElementById("hero-banner").style.display = "flex";
  document.getElementById("hero-bg").style.backgroundImage = `linear-gradient(to right, rgba(8, 7, 17, 1) 0%, rgba(8, 7, 17, 0.3) 100%), url(${movie.poster})`;
  document.getElementById("hero-title").innerText = movie.movie_name;
  document.getElementById("hero-lang").innerText = movie.language;
  document.getElementById("hero-genre").innerText = movie.genre;
  document.getElementById("hero-duration").innerText = movie.duration;
  document.getElementById("hero-rating").innerText = movie.rating;
  document.getElementById("hero-desc").innerText = movie.description;
  
  document.getElementById("hero-book-btn").addEventListener("click", () => {
    selectMovie(movie);
  });
}

function populateFilters(movieList) {
  const langs = [...new Set(movieList.map(m => m.language).filter(Boolean))];
  const genres = [...new Set(movieList.map(m => m.genre).filter(Boolean))];

  const langSelect = document.getElementById("lang-select");
  langs.forEach(lang => {
    const opt = document.createElement("option");
    opt.value = lang;
    opt.innerText = lang;
    opt.style.background = "#0c0a1a";
    langSelect.appendChild(opt);
  });

  const genreSelect = document.getElementById("genre-select");
  genres.forEach(g => {
    const opt = document.createElement("option");
    opt.value = g;
    opt.innerText = g;
    opt.style.background = "#0c0a1a";
    genreSelect.appendChild(opt);
  });
}

function selectMovie(movie) {
  sessionStorage.setItem("selectedMovie", JSON.stringify(movie));
  window.location.href = "booking.html";
}

function renderMovies(movieList) {
  const grid = document.getElementById("movies-grid");
  grid.innerHTML = "";

  if (movieList.length === 0) {
    grid.innerHTML = `<div style="grid-column: 1/-1; padding: 48px; text-align: center; color: var(--text-secondary);">No movies match your filters.</div>`;
    return;
  }

  movieList.forEach(movie => {
    const card = document.createElement("div");
    card.className = "glass-card";
    card.style.cursor = "pointer";
    card.style.display = "flex";
    card.style.flexDirection = "column";
    card.style.padding = "16px";
    card.style.borderRadius = "16px";
    card.style.position = "relative";
    card.style.overflow = "hidden";

    card.innerHTML = `
      <div style="width: 100%; height: 280px; borderRadius: 10px; background: rgba(255, 255, 255, 0.02); border: 1px solid var(--border-glass); display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; margin-bottom: 16px;">
        <img src="${movie.poster}" alt="${movie.movie_name}" style="width: 100%; height: 100%; object-fit: cover;">
        <div style="position: absolute; top: 10px; right: 10px; display: flex; align-items: center; gap: 4px; background: rgba(8, 7, 17, 0.85); border: 1px solid rgba(251, 191, 36, 0.4); padding: 4px 8px; borderRadius: 6px; color: #fbbf24; font-size: 0.8rem; font-weight: 700;">
          ★ ${movie.rating}
        </div>
      </div>
      <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${movie.movie_name}</h3>
      <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; color: var(--text-secondary); margin-top: auto;">
        <span>${movie.genre}</span>
        <span>${movie.duration}</span>
      </div>
    `;

    card.addEventListener("click", () => {
      card.style.transform = "scale(0.98)";
      setTimeout(() => { selectMovie(movie); }, 100);
    });

    grid.appendChild(card);
  });
}

// Filter Listeners
const searchInput = document.getElementById("search-input");
const langSelect = document.getElementById("lang-select");
const genreSelect = document.getElementById("genre-select");

function applyFilters() {
  const search = searchInput.value.toLowerCase();
  const lang = langSelect.value;
  const genre = genreSelect.value;

  let result = movies;
  if (search) {
    result = result.filter(m => m.movie_name.toLowerCase().includes(search));
  }
  if (lang !== "All") {
    result = result.filter(m => m.language === lang);
  }
  if (genre !== "All") {
    result = result.filter(m => m.genre === genre);
  }
  renderMovies(result);
}

searchInput.addEventListener("input", applyFilters);
langSelect.addEventListener("change", applyFilters);
genreSelect.addEventListener("change", applyFilters);

fetchMovies();
