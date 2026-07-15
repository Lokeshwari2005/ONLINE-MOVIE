import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { Film, Calendar, Star, Search, Filter } from "lucide-react";

export default function MoviesPage({ navigateTo }) {
  const { API_BASE, setMovieSelection } = useApp();
  const [movies, setMovies] = useState([]);
  const [filteredMovies, setFilteredMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [langFilter, setLangFilter] = useState("All");
  const [genreFilter, setGenreFilter] = useState("All");
  const [loading, setLoading] = useState(true);

  // Available filters extracted dynamically
  const [languages, setLanguages] = useState([]);
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    fetchMovies();
  }, []);

  const fetchMovies = async () => {
    try {
      const res = await fetch(`${API_BASE}/movies`);
      const data = await res.json();
      if (data.success) {
        setMovies(data.movies);
        setFilteredMovies(data.movies);

        // Dynamically find languages and genres
        const langs = ["All", ...new Set(data.movies.map((m) => m.language).filter(Boolean))];
        const gens = ["All", ...new Set(data.movies.map((m) => m.genre).filter(Boolean))];
        setLanguages(langs);
        setGenres(gens);
      }
    } catch (err) {
      console.error("Error fetching movies:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let result = movies;

    if (search.trim() !== "") {
      result = result.filter((m) =>
        m.movie_name.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (langFilter !== "All") {
      result = result.filter((m) => m.language === langFilter);
    }

    if (genreFilter !== "All") {
      result = result.filter((m) => m.genre === genreFilter);
    }

    setFilteredMovies(result);
  }, [search, langFilter, genreFilter, movies]);

  const handleSelectMovie = (movie) => {
    setMovieSelection(movie);
    navigateTo("movie-details");
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "50vh" }}>
        <h3 style={{ color: "var(--text-secondary)" }}>Loading Movies...</h3>
      </div>
    );
  }

  // Hero movie is the first one, if any
  const heroMovie = movies.length > 0 ? movies[0] : null;

  return (
    <div className="animate-fade-in" style={{ padding: "0 24px 48px 24px", display: "flex", flexDirection: "column", gap: "32px" }}>
      
      {/* Hero Banner */}
      {heroMovie && (
        <div
          className="glass-panel"
          style={{
            position: "relative",
            minHeight: "360px",
            borderRadius: "24px",
            overflow: "hidden",
            display: "flex",
            alignItems: "flex-end",
            padding: "48px",
            background: `linear-gradient(to right, rgba(8, 7, 17, 0.95) 30%, rgba(8, 7, 17, 0.4) 60%, transparent 100%)`,
          }}
        >
          {/* Background image style */}
          <div
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              bottom: 0,
              width: "60%",
              backgroundImage: `linear-gradient(to right, rgba(8, 7, 17, 1) 0%, rgba(8, 7, 17, 0.3) 100%), url(${heroMovie.poster})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              zIndex: -1,
            }}
          ></div>

          <div style={{ maxWidth: "550px", display: "flex", flexDirection: "column", gap: "16px", zIndex: 1 }}>
            <span className="badge badge-primary" style={{ alignSelf: "flex-start" }}>Trending Blockbuster</span>
            <h1 style={{ fontSize: "3rem", fontWeight: 800, lineHeight: 1.1, background: "linear-gradient(to right, #f8fafc, #cbd5e1)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              {heroMovie.movie_name}
            </h1>
            <div style={{ display: "flex", gap: "12px", alignItems: "center", fontSize: "0.9rem", color: "var(--text-secondary)" }}>
              <span className="badge" style={{ backgroundColor: "rgba(255, 255, 255, 0.07)", border: "1px solid var(--border-glass)" }}>{heroMovie.language}</span>
              <span>•</span>
              <span>{heroMovie.genre}</span>
              <span>•</span>
              <span>{heroMovie.duration}</span>
              <span>•</span>
              <div style={{ display: "flex", alignItems: "center", gap: "4px", color: "#fbbf24" }}>
                <Star size={16} fill="#fbbf24" />
                <span style={{ fontWeight: 600 }}>{heroMovie.rating}</span>
              </div>
            </div>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: 1.6, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
              {heroMovie.description}
            </p>
            <button
              onClick={() => handleSelectMovie(heroMovie)}
              className="btn-primary"
              style={{ alignSelf: "flex-start", marginTop: "12px", padding: "14px 28px", borderRadius: "10px", fontSize: "1rem" }}
            >
              <Calendar size={18} />
              <span>Book Tickets</span>
            </button>
          </div>
        </div>
      )}

      {/* Filter and Search Section */}
      <div
        className="glass-panel"
        style={{
          padding: "20px 32px",
          borderRadius: "16px",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "20px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px", position: "relative", minWidth: "280px", flex: 1 }}>
          <Search size={18} style={{ position: "absolute", left: "14px", color: "var(--text-secondary)" }} />
          <input
            type="text"
            className="glass-input"
            placeholder="Search movies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: "42px" }}
          />
        </div>

        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Filter size={16} style={{ color: "var(--text-secondary)" }} />
            <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>Language:</span>
            <select
              value={langFilter}
              onChange={(e) => setLangFilter(e.target.value)}
              className="glass-input"
              style={{ width: "130px", padding: "8px 12px", fontSize: "0.85rem", cursor: "pointer" }}
            >
              {languages.map((l) => (
                <option key={l} value={l} style={{ background: "#0c0a1a", color: "#fff" }}>{l}</option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>Genre:</span>
            <select
              value={genreFilter}
              onChange={(e) => setGenreFilter(e.target.value)}
              className="glass-input"
              style={{ width: "140px", padding: "8px 12px", fontSize: "0.85rem", cursor: "pointer" }}
            >
              {genres.map((g) => (
                <option key={g} value={g} style={{ background: "#0c0a1a", color: "#fff" }}>{g}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grid List */}
      <div>
        <h2 style={{ fontSize: "1.6rem", fontWeight: 700, marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px" }}>
          <Film size={22} style={{ color: "var(--primary)" }} />
          <span>Now Showing</span>
          <span style={{ fontSize: "0.9rem", fontWeight: 400, color: "var(--text-secondary)" }}>
            ({filteredMovies.length} movies)
          </span>
        </h2>

        {filteredMovies.length === 0 ? (
          <div className="glass-card" style={{ padding: "48px", textAlign: "center" }}>
            <p style={{ color: "var(--text-secondary)" }}>No movies found matching your filters.</p>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
              gap: "24px",
            }}
          >
            {filteredMovies.map((movie) => (
              <div
                key={movie.movie_id}
                className="glass-card animate-fade-in"
                onClick={() => handleSelectMovie(movie)}
                style={{
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  padding: "16px",
                  borderRadius: "16px",
                  position: "relative",
                  overflow: "hidden"
                }}
              >
                {/* Poster Image */}
                <div
                  style={{
                    width: "100%",
                    height: "280px",
                    borderRadius: "10px",
                    background: "rgba(255, 255, 255, 0.02)",
                    border: "1px solid var(--border-glass)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                    overflow: "hidden",
                    marginBottom: "16px"
                  }}
                >
                  {movie.poster ? (
                    <img
                      src={movie.poster}
                      alt={movie.movie_name}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    <Film size={48} style={{ opacity: 0.3, color: "var(--primary)" }} />
                  )}
                  <div
                    style={{
                      position: "absolute",
                      top: "10px",
                      right: "10px",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                      background: "rgba(8, 7, 17, 0.8)",
                      border: "1px solid rgba(251, 191, 36, 0.4)",
                      padding: "4px 8px",
                      borderRadius: "6px",
                      color: "#fbbf24",
                      fontSize: "0.8rem",
                      fontWeight: 700
                    }}
                  >
                    <Star size={12} fill="#fbbf24" />
                    <span>{movie.rating}</span>
                  </div>
                </div>

                <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "8px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {movie.movie_name}
                </h3>
                
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: "auto" }}>
                  <span>{movie.genre}</span>
                  <span>{movie.duration}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
