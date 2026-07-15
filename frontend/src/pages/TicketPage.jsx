import React from "react";
import { CheckCircle, Film, ShoppingBag, CreditCard, Calendar, RefreshCw } from "lucide-react";

export default function TicketPage({ navigateTo, bookingResult }) {
  if (!bookingResult) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "60vh", gap: "16px" }}>
        <p style={{ color: "var(--text-secondary)" }}>No ticket data available.</p>
        <button onClick={() => navigateTo("movies")} className="btn-primary">
          Go Browse Movies
        </button>
      </div>
    );
  }

  const {
    bookingId,
    movie,
    show,
    seats,
    snacks,
    appliedOffer,
    grandTotal,
    paymentMethod,
    transactionId
  } = bookingResult;

  // Format date helper
  const formatDateString = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="animate-fade-in" style={{ padding: "0 24px 48px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: "32px" }}>
      
      {/* Success banner */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", textAlign: "center" }}>
        <div
          style={{
            width: "60px",
            height: "60px",
            borderRadius: "50%",
            background: "rgba(16, 185, 129, 0.15)",
            border: "1px solid rgba(16, 185, 129, 0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--success)",
            boxShadow: "0 0 20px rgba(16, 185, 129, 0.3)"
          }}
        >
          <CheckCircle size={32} />
        </div>
        <h2 style={{ fontSize: "1.8rem", fontWeight: 800 }}>Booking Confirmed!</h2>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>
          Your ticket has been booked successfully. Present the QR code at the entrance.
        </p>
      </div>

      {/* Stylized Ticket component */}
      <div
        className="glass-panel"
        style={{
          width: "100%",
          maxWidth: "500px",
          borderRadius: "24px",
          overflow: "hidden",
          boxShadow: "0 15px 40px rgba(0, 0, 0, 0.4), 0 0 2px rgba(255, 255, 255, 0.1)",
          background: "linear-gradient(180deg, rgba(20, 18, 38, 0.75) 0%, rgba(10, 8, 20, 0.9) 100%)"
        }}
      >
        
        {/* Ticket Header (Movie Info) */}
        <div
          style={{
            padding: "32px 32px 24px 32px",
            borderBottom: "2px dashed var(--border-glass)",
            position: "relative"
          }}
        >
          {/* Decorative left punch out */}
          <div style={{ width: "20px", height: "20px", background: "var(--bg-dark)", borderRadius: "50%", position: "absolute", bottom: "-10px", left: "-10px" }}></div>
          {/* Decorative right punch out */}
          <div style={{ width: "20px", height: "20px", background: "var(--bg-dark)", borderRadius: "50%", position: "absolute", bottom: "-10px", right: "-10px" }}></div>

          <span className="badge badge-primary" style={{ marginBottom: "10px" }}>
            {movie.genre}
          </span>
          <h3 style={{ fontSize: "1.8rem", fontWeight: 800, lineHeight: 1.2, display: "flex", gap: "10px", alignItems: "center" }}>
            <Film size={22} style={{ color: "var(--primary)" }} />
            <span>{movie.movie_name}</span>
          </h3>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginTop: "4px" }}>
            {movie.language} • {movie.duration}
          </p>
        </div>

        {/* Ticket Details Body */}
        <div style={{ padding: "32px", display: "flex", flexDirection: "column", gap: "24px" }}>
          
          {/* Show details */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
            <div>
              <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 600 }}>Date</span>
              <p style={{ fontSize: "0.95rem", fontWeight: 700, color: "#fff", marginTop: "4px" }}>{formatDateString(show.show_date)}</p>
            </div>
            <div>
              <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 600 }}>Show Time</span>
              <p style={{ fontSize: "0.95rem", fontWeight: 700, color: "#fff", marginTop: "4px" }}>{show.show_time.substring(0, 5)}</p>
            </div>
            <div>
              <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 600 }}>Screen / Theatre</span>
              <p style={{ fontSize: "0.95rem", fontWeight: 700, color: "#fff", marginTop: "4px" }}>{show.screen_name}</p>
            </div>
            <div>
              <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 600 }}>Seat Number(s)</span>
              <p style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--success)", marginTop: "4px" }}>{bookingResult.seats.map(s => s.seat_number).join(", ")}</p>
            </div>
          </div>

          <div style={{ height: "1px", background: "var(--border-glass)" }}></div>

          {/* Booking transaction info */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "0.85rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-secondary)" }}>Booking ID</span>
              <span style={{ fontWeight: 700, color: "#fff" }}>#000{bookingId}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-secondary)" }}>Transaction ID</span>
              <span style={{ fontFamily: "monospace", color: "var(--text-secondary)" }}>{transactionId}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-secondary)" }}>Payment Option</span>
              <span style={{ fontWeight: 600, color: "#fff" }}>{paymentMethod}</span>
            </div>
          </div>

          {/* Snacks lists if ordered */}
          {snacks.length > 0 && (
            <>
              <div style={{ height: "1px", background: "var(--border-glass)" }}></div>
              <div>
                <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" }}>
                  <ShoppingBag size={14} />
                  <span>Ordered Snacks</span>
                </span>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "10px" }}>
                  {snacks.map((item) => (
                    <div key={item.snack_id} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                      <span style={{ color: "var(--text-secondary)" }}>{item.snack_name} (x{item.quantity})</span>
                      <span style={{ fontWeight: 600, color: "#fff" }}>₹{(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          <div style={{ height: "1px", background: "var(--border-glass)" }}></div>

          {/* Final amount */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "0.95rem", fontWeight: 700 }}>Total Paid:</span>
            <span style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--success)" }}>
              ₹{grandTotal.toFixed(2)}
            </span>
          </div>

          {/* Stylized QR Code Mock */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: "16px", gap: "10px" }}>
            <div
              style={{
                width: "120px",
                height: "120px",
                background: "#fff",
                borderRadius: "12px",
                padding: "8px",
                boxShadow: "0 0 15px rgba(255, 255, 255, 0.1)",
                display: "flex",
                flexWrap: "wrap",
                gap: "2px",
                justifyContent: "center",
                alignContent: "center"
              }}
            >
              {/* Generate standard matrix blocks */}
              {Array.from({ length: 49 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: "14px",
                    height: "14px",
                    background: (i % 3 === 0 || i % 7 === 0 || (i > 10 && i < 20) || i === 0 || i === 6 || i === 42 || i === 48) ? "#080711" : "#fff"
                  }}
                ></div>
              ))}
            </div>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", letterSpacing: "2px" }}>SCAN ENTRY TICKET</span>
          </div>

        </div>

      </div>

      {/* CTAs */}
      <div style={{ display: "flex", gap: "16px" }}>
        <button
          onClick={handlePrint}
          className="btn-secondary"
          style={{ padding: "12px 24px", borderRadius: "10px", fontWeight: 600 }}
        >
          Print / Save PDF
        </button>
        <button
          onClick={() => navigateTo("movies")}
          className="btn-primary"
          style={{ padding: "12px 24px", borderRadius: "10px", fontWeight: 600, gap: "6px" }}
        >
          <RefreshCw size={16} />
          <span>Book Another Ticket</span>
        </button>
      </div>

    </div>
  );
}
