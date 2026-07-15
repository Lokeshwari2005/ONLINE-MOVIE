import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { ArrowLeft, Ticket, User, Mail, Phone, Calendar, CheckCircle, Clock } from "lucide-react";

export default function ProfilePage({ navigateTo }) {
  const { API_BASE, user, showToast } = useApp();
  const [profileData, setProfileData] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigateTo("auth");
      return;
    }
    fetchProfileAndBookings();
  }, [user]);

  const fetchProfileAndBookings = async () => {
    try {
      // 1. Fetch Profile
      const profileRes = await fetch(`${API_BASE}/profile/${user.user_id}`);
      const profileJson = await profileRes.json();
      if (profileJson.success) {
        setProfileData(profileJson.user);
      }

      // 2. Fetch Bookings history
      const bookingsRes = await fetch(`${API_BASE}/bookings/${user.user_id}`);
      const bookingsJson = await bookingsRes.json();
      if (bookingsJson.success) {
        setBookings(bookingsJson.bookings);
      }
    } catch (err) {
      console.error(err);
      showToast("Error loading profile data", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this ticket? This action cannot be undone.")) return;
    try {
      const res = await fetch(`${API_BASE}/bookings/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ booking_id: bookingId })
      });
      const data = await res.json();
      if (data.success) {
        showToast("Ticket cancelled successfully! Refund processing.");
        fetchProfileAndBookings();
      } else {
        showToast(data.message || "Cancellation failed", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Server communication error", "error");
    }
  };

  // Format date helper
  const formatDateString = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "50vh" }}>
        <h3 style={{ color: "var(--text-secondary)" }}>Loading profile...</h3>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ padding: "0 24px 48px 24px", display: "flex", flexDirection: "column", gap: "28px" }}>
      
      {/* Back button */}
      <button
        onClick={() => navigateTo("movies")}
        className="btn-secondary"
        style={{ alignSelf: "flex-start", padding: "8px 16px", borderRadius: "8px", gap: "6px" }}
      >
        <ArrowLeft size={16} />
        <span>Back to Movies</span>
      </button>

      {/* Profile Details Header */}
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 2.8fr", gap: "32px", alignItems: "start" }}>
        
        {/* User Card */}
        <div
          className="glass-card"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            padding: "32px 24px",
            gap: "16px"
          }}
        >
          {/* Avatar icon */}
          <div
            style={{
              width: "80px",
              height: "80px",
              borderRadius: "50%",
              background: "linear-gradient(135deg, var(--primary), var(--secondary))",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "2.2rem",
              fontWeight: 800,
              color: "#fff",
              boxShadow: "0 5px 20px rgba(124, 58, 237, 0.3)"
            }}
          >
            {profileData ? profileData.name.charAt(0).toUpperCase() : "U"}
          </div>

          <div>
            <h3 style={{ fontSize: "1.3rem", fontWeight: 700 }}>{profileData?.name}</h3>
            <span className="badge badge-primary" style={{ marginTop: "6px" }}>CineMember</span>
          </div>

          <div style={{ width: "100%", height: "1px", background: "var(--border-glass)", margin: "8px 0" }}></div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px", width: "100%", textAlign: "left", fontSize: "0.9rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "var(--text-secondary)" }}>
              <Mail size={16} />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {profileData?.email}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "var(--text-secondary)" }}>
              <Phone size={16} />
              <span>{profileData?.phone || "No phone added"}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "var(--text-secondary)" }}>
              <Calendar size={16} />
              <span>Joined {formatDateString(profileData?.created_at)}</span>
            </div>
          </div>
        </div>

        {/* Bookings History list */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <h2 style={{ fontSize: "1.4rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "10px" }}>
            <Ticket size={22} style={{ color: "var(--primary)" }} />
            <span>My Bookings History</span>
            <span style={{ fontSize: "0.85rem", fontWeight: 400, color: "var(--text-secondary)" }}>
              ({bookings.length} reservations)
            </span>
          </h2>

          {bookings.length === 0 ? (
            <div className="glass-card" style={{ padding: "48px", textAlign: "center" }}>
              <p style={{ color: "var(--text-secondary)" }}>You have not booked any tickets yet.</p>
              <button onClick={() => navigateTo("movies")} className="btn-primary" style={{ marginTop: "16px", padding: "10px 20px" }}>
                Book Your First Movie
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {bookings.map((booking) => (
                <div
                  key={booking.booking_id}
                  className="glass-panel"
                  style={{
                    padding: "20px 24px",
                    borderRadius: "16px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}
                >
                  <div style={{ display: "flex", gap: "20px", alignItems: "center" }}>
                    {/* Decorative movie poster mock icon */}
                    <div
                      style={{
                        width: "50px",
                        height: "50px",
                        borderRadius: "10px",
                        background: "linear-gradient(135deg, rgba(124, 58, 237, 0.15), rgba(219, 39, 119, 0.15))",
                        border: "1px solid var(--border-glass)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "1.4rem",
                      }}
                    >
                      🎬
                    </div>

                    <div>
                      <h4 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#fff" }}>
                        {booking.movie_name}
                      </h4>
                      <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginTop: "4px" }}>
                        {booking.theatre_name} • {booking.screen_name} • Seat {booking.seat_number} ({booking.seat_type})
                      </p>
                    </div>
                  </div>

                  <div style={{ textAlign: "right", display: "flex", flexDirection: "column", gap: "8px", alignItems: "flex-end" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <Clock size={14} style={{ color: "var(--text-secondary)" }} />
                      <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                        {formatDateString(booking.show_date)} at {booking.show_time.substring(0, 5)}
                      </span>
                    </div>

                    <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                      <span style={{ fontSize: "1rem", fontWeight: 700, color: "var(--success)" }}>
                        ₹{parseFloat(booking.total_amount).toFixed(2)}
                      </span>
                      {booking.booking_status === "Cancelled" ? (
                        <span className="badge" style={{ background: "rgba(244, 63, 94, 0.15)", color: "#fb7185", border: "1px solid rgba(244, 63, 94, 0.2)" }}>
                          Cancelled
                        </span>
                      ) : (
                        <>
                          <span className="badge badge-success">
                            {booking.booking_status}
                          </span>
                          <button
                            onClick={() => handleCancelBooking(booking.booking_id)}
                            className="btn-secondary"
                            style={{ padding: "4px 10px", fontSize: "0.75rem", borderColor: "rgba(244, 63, 94, 0.3)", color: "#fb7185" }}
                          >
                            Cancel Ticket
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
