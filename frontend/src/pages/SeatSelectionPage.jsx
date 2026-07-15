import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { ArrowLeft, ChevronRight, Check } from "lucide-react";

export default function SeatSelectionPage({ navigateTo }) {
  const { API_BASE, bookingFlow, selectSeatToggle, showToast } = useApp();
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);

  const { movie, show, selectedSeats } = bookingFlow;

  useEffect(() => {
    if (!show) {
      navigateTo("movies");
      return;
    }
    fetchSeats();
  }, [show]);

  const fetchSeats = async () => {
    try {
      const res = await fetch(`${API_BASE}/seats`);
      const data = await res.json();
      if (data.success) {
        // Filter seats belonging to this show
        const showSeats = data.seats.filter((seat) => seat.show_id === show.show_id);
        setSeats(showSeats);
      }
    } catch (err) {
      console.error(err);
      showToast("Error loading seating chart", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSeatClick = (seat) => {
    if (seat.status === "Booked") {
      showToast("Seat is already reserved", "error");
      return;
    }
    // Toggle selection
    selectSeatToggle(seat);
  };

  const handleNext = () => {
    if (selectedSeats.length === 0) {
      showToast("Please choose a seat to proceed", "warning");
      return;
    }
    navigateTo("snacks");
  };

  if (!show) return null;

  // Let's group seats by rows. Rows can be derived from seat letter prefix: A1, A2 -> Row A.
  const seatsByRow = seats.reduce((groups, seat) => {
    const rowChar = seat.seat_number.charAt(0);
    if (!groups[rowChar]) {
      groups[rowChar] = [];
    }
    groups[rowChar].push(seat);
    return groups;
  }, {});

  // Sort seats in each row by number
  Object.keys(seatsByRow).forEach((row) => {
    seatsByRow[row].sort((a, b) => {
      const numA = parseInt(a.seat_number.substring(1));
      const numB = parseInt(b.seat_number.substring(1));
      return numA - numB;
    });
  });

  // Calculate pricing helper based on type
  const getSeatPriceModifier = (type) => {
    if (type === "Silver") return 0;
    if (type === "Gold") return 30; // Gold costs +30
    if (type === "Platinum") return 70; // Platinum costs +70
    return 0;
  };

  const getSeatPrice = (type) => {
    return parseFloat(show.ticket_price) + getSeatPriceModifier(type);
  };

  const getSeatColor = (seat, isSelected) => {
    if (seat.status === "Booked") return "#4b5563"; // Gray/Muted
    if (isSelected) return "var(--success)"; // Neon Green
    if (seat.seat_type === "Platinum") return "#c084fc"; // Purple
    if (seat.seat_type === "Gold") return "#fbbf24"; // Gold/Amber
    return "#06b6d4"; // Silver/Cyan
  };

  return (
    <div className="animate-fade-in" style={{ padding: "0 24px 48px 24px", display: "flex", flexDirection: "column", gap: "28px" }}>
      
      {/* Back button */}
      <button
        onClick={() => navigateTo("movie-details")}
        className="btn-secondary"
        style={{ alignSelf: "flex-start", padding: "8px 16px", borderRadius: "8px", gap: "6px" }}
      >
        <ArrowLeft size={16} />
        <span>Back to Showtime</span>
      </button>

      {/* Booking Header Info */}
      <div className="glass-panel" style={{ padding: "20px 32px", borderRadius: "16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 style={{ fontSize: "1.3rem", fontWeight: 700 }}>{movie.movie_name}</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginTop: "4px" }}>
            {show.screen_name} • {show.show_time.substring(0, 5)} • Base Price: ₹{show.ticket_price}
          </p>
        </div>
        <div style={{ display: "flex", gap: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ width: "12px", height: "12px", borderRadius: "3px", border: "1px solid #06b6d4" }}></span>
            <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Silver</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ width: "12px", height: "12px", borderRadius: "3px", border: "1px solid #fbbf24" }}></span>
            <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Gold (+₹30)</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ width: "12px", height: "12px", borderRadius: "3px", border: "1px solid #c084fc" }}></span>
            <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Platinum (+₹70)</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ width: "12px", height: "12px", borderRadius: "3px", background: "var(--success)" }}></span>
            <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Selected</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ width: "12px", height: "12px", borderRadius: "3px", background: "#4b5563" }}></span>
            <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Booked</span>
          </div>
        </div>
      </div>

      {/* Screen layout & grid */}
      <div className="glass-card" style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "40px", borderRadius: "20px" }}>
        
        {/* Curved screen graphic */}
        <div style={{ width: "70%", display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "48px" }}>
          <div
            style={{
              width: "100%",
              height: "12px",
              borderRadius: "50%",
              boxShadow: "0 -8px 20px rgba(124, 58, 237, 0.45)",
              borderTop: "3px solid var(--primary)",
              marginBottom: "8px"
            }}
          ></div>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", letterSpacing: "4px", textTransform: "uppercase" }}>SCREEN</span>
        </div>

        {/* Seating Grid Map */}
        {loading ? (
          <p style={{ color: "var(--text-secondary)" }}>Loading seating chart...</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px", width: "100%", alignItems: "center" }}>
            {Object.entries(seatsByRow).map(([rowLabel, rowSeats]) => (
              <div key={rowLabel} style={{ display: "flex", alignItems: "center", gap: "24px" }}>
                
                {/* Row Label Left */}
                <span style={{ width: "20px", fontWeight: 700, color: "var(--text-muted)", fontSize: "1.1rem" }}>{rowLabel}</span>
                
                {/* Seats List */}
                <div style={{ display: "flex", gap: "10px" }}>
                  {rowSeats.map((seat) => {
                    const isSelected = selectedSeats.some((s) => s.seat_id === seat.seat_id);
                    const color = getSeatColor(seat, isSelected);
                    const isBooked = seat.status === "Booked";

                    return (
                      <div
                        key={seat.seat_id}
                        onClick={() => handleSeatClick(seat)}
                        style={{
                          width: "36px",
                          height: "36px",
                          borderRadius: "8px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: isBooked ? "not-allowed" : "pointer",
                          fontSize: "0.8rem",
                          fontWeight: 700,
                          // Border / outline styles
                          border: isSelected || isBooked ? "none" : `1px solid ${color}`,
                          background: isBooked
                            ? "#1f2937"
                            : isSelected
                            ? "var(--success)"
                            : "rgba(255, 255, 255, 0.02)",
                          color: isBooked
                            ? "#4b5563"
                            : isSelected
                            ? "#080710"
                            : "#fff",
                          boxShadow: isSelected
                            ? `0 0 15px var(--success)`
                            : isBooked
                            ? "none"
                            : `0 0 4px ${color}40`,
                          transform: isSelected ? "scale(1.08)" : "none",
                          transition: "var(--transition)",
                        }}
                        title={`${seat.seat_number} - ${seat.seat_type} (₹${getSeatPrice(seat.seat_type)})`}
                      >
                        {isBooked ? "✖" : seat.seat_number.substring(1)}
                      </div>
                    );
                  })}
                </div>

                {/* Row Label Right */}
                <span style={{ width: "20px", fontWeight: 700, color: "var(--text-muted)", fontSize: "1.1rem" }}>{rowLabel}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Selected summary & checkout flow action */}
      {selectedSeats.length > 0 && (
        <div
          className="glass-panel animate-fade-in"
          style={{
            padding: "24px 40px",
            borderRadius: "16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            boxShadow: "0 0 25px rgba(16, 185, 129, 0.15)",
            border: "1px solid rgba(16, 185, 129, 0.2)"
          }}
        >
          <div>
            <span style={{ color: "var(--text-secondary)", fontSize: "0.85rem", textTransform: "uppercase", fontWeight: 600 }}>Selected Seats</span>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "4px", flexWrap: "wrap" }}>
              <h3 style={{ fontSize: "1.6rem", fontWeight: 800, color: "#fff" }}>
                {selectedSeats.map(s => s.seat_number).join(", ")}
              </h3>
              <span className="badge badge-primary">{selectedSeats.length} Ticket(s)</span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "40px" }}>
            <div style={{ textAlign: "right" }}>
              <span style={{ color: "var(--text-secondary)", fontSize: "0.85rem", textTransform: "uppercase", fontWeight: 600 }}>Total Seat Price</span>
              <h3 style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--success)", marginTop: "4px" }}>
                ₹{selectedSeats.reduce((sum, s) => sum + getSeatPrice(s.seat_type), 0).toFixed(2)}
              </h3>
            </div>
            
            <button
              onClick={handleNext}
              className="btn-primary"
              style={{
                padding: "16px 32px",
                borderRadius: "12px",
                fontSize: "1.05rem",
                gap: "10px",
                boxShadow: "0 4px 15px rgba(124, 58, 237, 0.3)",
              }}
            >
              <span>Add Snacks & Combos</span>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
