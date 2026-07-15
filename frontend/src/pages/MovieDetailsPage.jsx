import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { ArrowLeft, Clock, Star, Calendar, MessageSquare, ChevronRight, Send, User } from "lucide-react";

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

export default function MovieDetailsPage({ navigateTo }) {
  const { API_BASE, bookingFlow, setShowSelection, showToast } = useApp();
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedShow, setSelectedShow] = useState(null);

  const movie = bookingFlow.movie;

  // Local reviews state to allow writing reviews dynamically
  const [reviewsList, setReviewsList] = useState([]);
  const [newReviewer, setNewReviewer] = useState("");
  const [newComment, setNewComment] = useState("");
  const [newRating, setNewRating] = useState(5);

  useEffect(() => {
    if (!movie) {
      navigateTo("movies");
      return;
    }
    fetchShows();
    
    // Load reviews
    const key = movie.movie_name.toLowerCase();
    const details = MOVIE_DETAILS_MAP[key] || { cast: [], reviews: [] };
    setReviewsList(details.reviews);
  }, [movie]);

  const fetchShows = async () => {
    try {
      const res = await fetch(`${API_BASE}/shows`);
      const data = await res.json();
      if (data.success) {
        // Filter shows for this movie
        const movieShows = data.shows.filter(
          (sh) => sh.movie_name.toLowerCase() === movie.movie_name.toLowerCase()
        );
        setShows(movieShows);
      }
    } catch (err) {
      console.error(err);
      showToast("Error fetching showtimes", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectShow = (show) => {
    setSelectedShow(show);
  };

  const handleNext = () => {
    if (!selectedShow) {
      showToast("Please select a showtime to proceed", "warning");
      return;
    }
    setShowSelection(selectedShow);
    navigateTo("seat-selection");
  };

  const handleAddReview = (e) => {
    e.preventDefault();
    if (!newReviewer.trim() || !newComment.trim()) {
      showToast("Please complete the review form", "warning");
      return;
    }
    const review = {
      user: newReviewer,
      rating: newRating,
      comment: newComment
    };
    setReviewsList((prev) => [review, ...prev]);
    setNewReviewer("");
    setNewComment("");
    setNewRating(5);
    showToast("Review submitted successfully!");
  };

  if (!movie) return null;

  // Format date helper
  const formatDateString = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  // Group shows by date
  const showsByDate = shows.reduce((groups, show) => {
    const dateKey = show.show_date.split("T")[0];
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(show);
    return groups;
  }, {});

  // Load cast details
  const movieDetails = MOVIE_DETAILS_MAP[movie.movie_name.toLowerCase()] || { cast: [], reviews: [] };
  const castList = movieDetails.cast;

  return (
    <div className="animate-fade-in" style={{ padding: "0 24px 48px 24px", display: "flex", flexDirection: "column", gap: "32px" }}>
      
      {/* Back navigation */}
      <button
        onClick={() => navigateTo("movies")}
        className="btn-secondary"
        style={{ alignSelf: "flex-start", padding: "8px 16px", borderRadius: "8px", gap: "6px" }}
      >
        <ArrowLeft size={16} />
        <span>Back to Movies</span>
      </button>

      {/* Main Details Panel */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "40px", alignItems: "start" }}>
        
        {/* Poster Media Card */}
        <div
          className="glass-panel"
          style={{
            height: "450px",
            borderRadius: "20px",
            background: "linear-gradient(135deg, rgba(124, 58, 237, 0.15), rgba(219, 39, 119, 0.15))",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            border: "1px solid var(--border-glass)",
            position: "relative",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.3)",
            overflow: "hidden"
          }}
        >
          {movie.poster ? (
            <img
              src={movie.poster}
              alt={movie.movie_name}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <>
              <div style={{ color: "var(--primary)", opacity: 0.5, marginBottom: "20px" }}>
                <Clock size={80} />
              </div>
              <h2 style={{ fontSize: "1.5rem", fontWeight: 700, padding: "0 20px", textAlign: "center" }}>
                {movie.movie_name}
              </h2>
            </>
          )}

          <div
            style={{
              position: "absolute",
              top: "20px",
              right: "20px",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: "rgba(8, 7, 17, 0.85)",
              border: "1px solid rgba(251, 191, 36, 0.4)",
              padding: "6px 12px",
              borderRadius: "8px",
              color: "#fbbf24",
              fontWeight: 700,
            }}
          >
            <Star size={16} fill="#fbbf24" />
            <span>{movie.rating}</span>
          </div>
        </div>

        {/* Text Details & Showtimes selection */}
        <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
          <div>
            <span className="badge badge-primary" style={{ marginBottom: "12px" }}>
              {movie.genre}
            </span>
            <h1 style={{ fontSize: "2.8rem", fontWeight: 800, letterSpacing: "-1px" }}>
              {movie.movie_name}
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "1.05rem", lineHeight: 1.6, marginTop: "16px" }}>
              {movie.description}
            </p>
          </div>

          <div style={{ display: "flex", gap: "40px", borderBottom: "1px solid var(--border-glass)", paddingBottom: "20px" }}>
            <div>
              <span style={{ color: "var(--text-muted)", fontSize: "0.85rem", textTransform: "uppercase", fontWeight: 600 }}>Language</span>
              <p style={{ fontSize: "1.1rem", fontWeight: 600, marginTop: "4px" }}>{movie.language}</p>
            </div>
            <div>
              <span style={{ color: "var(--text-muted)", fontSize: "0.85rem", textTransform: "uppercase", fontWeight: 600 }}>Duration</span>
              <p style={{ fontSize: "1.1rem", fontWeight: 600, marginTop: "4px" }}>{movie.duration}</p>
            </div>
            <div>
              <span style={{ color: "var(--text-muted)", fontSize: "0.85rem", textTransform: "uppercase", fontWeight: 600 }}>Rating</span>
              <p style={{ fontSize: "1.1rem", fontWeight: 600, marginTop: "4px", color: "#fbbf24", display: "flex", alignItems: "center", gap: "4px" }}>
                <Star size={16} fill="#fbbf24" />
                <span>{movie.rating} / 10</span>
              </p>
            </div>
          </div>

          {/* Showtimes selectors */}
          <div>
            <h3 style={{ fontSize: "1.3rem", fontWeight: 700, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
              <Calendar size={20} style={{ color: "var(--primary)" }} />
              <span>Select Date & Showtime</span>
            </h3>

            {loading ? (
              <p style={{ color: "var(--text-secondary)" }}>Loading showtimes...</p>
            ) : Object.keys(showsByDate).length === 0 ? (
              <div className="glass-card" style={{ padding: "24px", textAlign: "center" }}>
                <p style={{ color: "var(--text-secondary)" }}>No active shows found for this movie.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                {Object.entries(showsByDate).map(([date, dateShows]) => (
                  <div key={date} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <h4 style={{ fontSize: "0.95rem", color: "var(--text-secondary)", fontWeight: 600 }}>
                      {formatDateString(date)}
                    </h4>
                    
                    <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                      {dateShows.map((sh) => {
                        const isSelected = selectedShow && selectedShow.show_id === sh.show_id;
                        // Format show time (e.g. "10:00:00" -> "10:00 AM")
                        const [hours, minutes] = sh.show_time.split(":");
                        const timeNum = parseInt(hours);
                        const ampm = timeNum >= 12 ? "PM" : "AM";
                        const displayHours = timeNum % 12 || 12;
                        const formattedTime = `${displayHours}:${minutes} ${ampm}`;

                        return (
                          <div
                            key={sh.show_id}
                            onClick={() => handleSelectShow(sh)}
                            className="glass-panel"
                            style={{
                              padding: "16px 20px",
                              borderRadius: "12px",
                              cursor: "pointer",
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              gap: "4px",
                              border: isSelected ? "1.5px solid var(--primary)" : "1px solid var(--border-glass)",
                              background: isSelected ? "rgba(124, 58, 237, 0.1)" : "var(--bg-card)",
                              boxShadow: isSelected ? "0 0 15px rgba(124, 58, 237, 0.25)" : "none",
                              minWidth: "120px",
                              transition: "var(--transition)",
                            }}
                          >
                            <span style={{ fontSize: "1.05rem", fontWeight: 700, color: isSelected ? "#fff" : "var(--text-primary)" }}>
                              {formattedTime}
                            </span>
                            <span style={{ fontSize: "0.8rem", color: isSelected ? "#c084fc" : "var(--text-muted)" }}>
                              {sh.screen_name}
                            </span>
                            <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--success)", marginTop: "4px" }}>
                              ₹{sh.ticket_price}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Trigger Button */}
          {selectedShow && (
            <button
              onClick={handleNext}
              className="btn-primary animate-fade-in"
              style={{
                alignSelf: "flex-end",
                marginTop: "16px",
                padding: "16px 36px",
                borderRadius: "12px",
                fontSize: "1.1rem",
                gap: "10px",
                boxShadow: "0 0 20px rgba(124, 58, 237, 0.3)"
              }}
            >
              <span>Choose Seats</span>
              <ChevronRight size={20} />
            </button>
          )}
        </div>
      </div>

      {/* Cast & Reviews Container */}
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1.8fr", gap: "40px", marginTop: "24px" }}>
        
        {/* Cast & Crew Section */}
        <div className="glass-panel" style={{ padding: "28px", borderRadius: "20px", height: "fit-content" }}>
          <h3 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "20px" }}>Cast & Crew</h3>
          {castList.length === 0 ? (
            <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Cast details unavailable.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {castList.map((actor, idx) => (
                <div key={idx} style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                  <div
                    style={{
                      width: "44px",
                      height: "44px",
                      borderRadius: "50%",
                      background: "rgba(255, 255, 255, 0.05)",
                      border: "1px solid var(--border-glass)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "var(--primary)",
                      fontWeight: 700,
                      fontSize: "0.95rem"
                    }}
                  >
                    {actor.name.charAt(0)}
                  </div>
                  <div>
                    <h5 style={{ fontSize: "0.95rem", fontWeight: 600, color: "#fff" }}>{actor.name}</h5>
                    <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: "2px" }}>{actor.role}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reviews Section */}
        <div className="glass-panel" style={{ padding: "28px", borderRadius: "20px", display: "flex", flexDirection: "column", gap: "24px" }}>
          
          <div>
            <h3 style={{ fontSize: "1.25rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "8px" }}>
              <MessageSquare size={20} style={{ color: "var(--primary)" }} />
              <span>Audience Reviews</span>
            </h3>

            {/* List of reviews */}
            <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "20px", maxHeight: "250px", overflowY: "auto", paddingRight: "4px" }}>
              {reviewsList.length === 0 ? (
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>No reviews written yet. Be the first!</p>
              ) : (
                reviewsList.map((review, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: "16px",
                      borderRadius: "12px",
                      background: "rgba(255, 255, 255, 0.015)",
                      border: "1px solid var(--border-glass)"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <User size={14} style={{ color: "var(--text-secondary)" }} />
                        <span style={{ fontSize: "0.9rem", fontWeight: 700, color: "#fff" }}>{review.user}</span>
                      </div>
                      <div style={{ display: "flex", gap: "2px" }}>
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            size={12}
                            fill={starIdx < review.rating ? "#fbbf24" : "none"}
                            color={starIdx < review.rating ? "#fbbf24" : "#4b5563"}
                          />
                        ))}
                      </div>
                    </div>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginTop: "8px", lineHeight: 1.5 }}>
                      "{review.comment}"
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div style={{ height: "1px", background: "var(--border-glass)" }}></div>

          {/* Add review form */}
          <div>
            <h4 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "12px" }}>Write a Review</h4>
            <form onSubmit={handleAddReview} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div style={{ display: "flex", gap: "16px" }}>
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "4px" }}>
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    className="glass-input"
                    value={newReviewer}
                    onChange={(e) => setNewReviewer(e.target.value)}
                    style={{ padding: "8px 12px", fontSize: "0.85rem" }}
                  />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Rating:</span>
                  <select
                    className="glass-input"
                    value={newRating}
                    onChange={(e) => setNewRating(parseInt(e.target.value))}
                    style={{ padding: "6px 10px", fontSize: "0.85rem", width: "70px", cursor: "pointer" }}
                  >
                    {[5, 4, 3, 2, 1].map(n => (
                      <option key={n} value={n} style={{ background: "#0c0a1a" }}>{n} ★</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  type="text"
                  required
                  placeholder="Share your thoughts about the movie..."
                  className="glass-input"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  style={{ padding: "8px 12px", fontSize: "0.85rem", flex: 1 }}
                />
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ padding: "8px 16px", borderRadius: "8px", gap: "4px" }}
                >
                  <Send size={14} />
                  <span>Submit</span>
                </button>
              </div>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
}
