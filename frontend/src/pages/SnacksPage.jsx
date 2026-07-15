import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { ArrowLeft, Coffee, ChevronRight, Plus, Minus, ShoppingBag } from "lucide-react";

export default function SnacksPage({ navigateTo }) {
  const { API_BASE, bookingFlow, updateSnackQuantity, showToast } = useApp();
  const [snacksList, setSnacksList] = useState([]);
  const [loading, setLoading] = useState(true);

  const { movie, show, selectedSeats, snacks } = bookingFlow;

  useEffect(() => {
    if (!show || selectedSeats.length === 0) {
      navigateTo("movies");
      return;
    }
    fetchSnacks();
  }, [show, selectedSeats]);

  const fetchSnacks = async () => {
    try {
      const res = await fetch(`${API_BASE}/snacks`);
      const data = await res.json();
      if (data.success) {
        setSnacksList(data.snacks);
      }
    } catch (err) {
      console.error(err);
      showToast("Error loading snacks menu", "error");
    } finally {
      setLoading(false);
    }
  };

  const getSnackQty = (snackId) => {
    const item = snacks.find((s) => s.snack_id === snackId);
    return item ? item.quantity : 0;
  };

  const calculateSnackTotal = () => {
    return snacks.reduce((total, item) => total + parseFloat(item.price) * item.quantity, 0);
  };

  const handleNext = () => {
    navigateTo("checkout");
  };

  if (!show || selectedSeats.length === 0) return null;

  return (
    <div className="animate-fade-in" style={{ padding: "0 24px 48px 24px", display: "flex", flexDirection: "column", gap: "28px" }}>
      
      {/* Back Navigation */}
      <button
        onClick={() => navigateTo("seat-selection")}
        className="btn-secondary"
        style={{ alignSelf: "flex-start", padding: "8px 16px", borderRadius: "8px", gap: "6px" }}
      >
        <ArrowLeft size={16} />
        <span>Back to Seat Selection</span>
      </button>

      {/* Booking summary header */}
      <div className="glass-panel" style={{ padding: "16px 24px", borderRadius: "12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", textTransform: "uppercase" }}>Booking Path</span>
          <p style={{ fontSize: "0.95rem", fontWeight: 600, color: "#fff", marginTop: "2px" }}>
            {movie.movie_name} • Seats: {selectedSeats.map(s => s.seat_number).join(", ")}
          </p>
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          <button onClick={handleNext} className="btn-secondary" style={{ padding: "10px 20px", borderRadius: "8px" }}>
            Skip Snacks
          </button>
          <button onClick={handleNext} className="btn-primary" style={{ padding: "10px 20px", borderRadius: "8px", gap: "6px" }}>
            <span>Checkout</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Food Layout */}
      <div style={{ display: "grid", gridTemplateColumns: "3fr 1.3fr", gap: "32px", alignItems: "start" }}>
        
        {/* Menu Grid */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <h2 style={{ fontSize: "1.4rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "10px" }}>
            <Coffee size={22} style={{ color: "var(--primary)" }} />
            <span>Grab some Food & Beverages</span>
          </h2>

          {loading ? (
            <p style={{ color: "var(--text-secondary)" }}>Loading menu...</p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "20px" }}>
              {snacksList.map((snack) => {
                const qty = getSnackQty(snack.snack_id);
                return (
                  <div
                    key={snack.snack_id}
                    className="glass-card"
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      padding: "16px",
                      borderRadius: "16px",
                      alignItems: "center",
                      textAlign: "center"
                    }}
                  >
                    {/* Snack Image */}
                    <div
                      style={{
                        width: "100%",
                        height: "120px",
                        borderRadius: "10px",
                        background: "rgba(255, 255, 255, 0.02)",
                        border: "1px solid var(--border-glass)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        overflow: "hidden",
                        marginBottom: "12px",
                      }}
                    >
                      {snack.image ? (
                        <img
                          src={snack.image}
                          alt={snack.snack_name}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        <span style={{ fontSize: "2.5rem" }}>🍿</span>
                      )}
                    </div>

                    <h4 style={{ fontSize: "1rem", fontWeight: 700, minHeight: "2.4em", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {snack.snack_name}
                    </h4>

                    <span style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--success)", margin: "8px 0" }}>
                      ₹{parseFloat(snack.price).toFixed(2)}
                    </span>

                    {/* Quantity selectors */}
                    <div style={{ display: "flex", alignItems: "center", gap: "14px", marginTop: "auto", width: "100%", justifyContent: "center" }}>
                      {qty > 0 ? (
                        <>
                          <button
                            onClick={() => updateSnackQuantity(snack, -1)}
                            className="btn-secondary"
                            style={{ width: "30px", height: "30px", padding: 0, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}
                          >
                            <Minus size={14} />
                          </button>
                          <span style={{ fontSize: "1.05rem", fontWeight: 700, width: "20px" }}>{qty}</span>
                          <button
                            onClick={() => updateSnackQuantity(snack, 1)}
                            className="btn-secondary"
                            style={{ width: "30px", height: "30px", padding: 0, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}
                          >
                            <Plus size={14} />
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => updateSnackQuantity(snack, 1)}
                          className="btn-secondary"
                          style={{
                            padding: "8px 16px",
                            fontSize: "0.85rem",
                            borderRadius: "8px",
                            width: "100%",
                            gap: "6px",
                          }}
                        >
                          <Plus size={14} />
                          <span>Add</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Snack Cart Sidebar */}
        <div
          className="glass-panel"
          style={{
            padding: "24px",
            borderRadius: "16px",
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            position: "sticky",
            top: "100px",
          }}
        >
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid var(--border-glass)", paddingBottom: "12px" }}>
            <ShoppingBag size={18} style={{ color: "var(--primary)" }} />
            <span>F&B Cart</span>
          </h3>

          {snacks.length === 0 ? (
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", textAlign: "center", padding: "20px 0" }}>
              No snacks selected yet.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px", maxHeight: "250px", overflowY: "auto", paddingRight: "4px" }}>
              {snacks.map((item) => (
                <div key={item.snack_id} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem", alignItems: "center" }}>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <span style={{ fontWeight: 600, color: "#fff" }}>{item.snack_name}</span>
                    <span style={{ color: "var(--text-secondary)", fontSize: "0.8rem" }}>
                      {item.quantity} x ₹{parseFloat(item.price).toFixed(2)}
                    </span>
                  </div>
                  <span style={{ fontWeight: 700, color: "var(--text-primary)" }}>
                    ₹{(parseFloat(item.price) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div
            style={{
              borderTop: "1px solid var(--border-glass)",
              paddingTop: "16px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}
          >
            <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)", fontWeight: 500 }}>Snacks Total:</span>
            <span style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--success)" }}>
              ₹{calculateSnackTotal().toFixed(2)}
            </span>
          </div>

          <button
            onClick={handleNext}
            className="btn-primary"
            style={{
              width: "100%",
              padding: "14px",
              borderRadius: "10px",
              fontSize: "0.95rem",
              gap: "6px"
            }}
          >
            <span>Proceed to Checkout</span>
            <ChevronRight size={16} />
          </button>
        </div>

      </div>
    </div>
  );
}
