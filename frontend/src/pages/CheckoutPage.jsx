import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { ArrowLeft, CreditCard, Tag, FileText, Check, ShieldAlert } from "lucide-react";

export default function CheckoutPage({ navigateTo, setBookingResult }) {
  const {
    API_BASE,
    user,
    bookingFlow,
    applyCoupon,
    removeCoupon,
    submitStudentVerification,
    completeBookingAndPayment,
    showToast
  } = useApp();

  const [offers, setOffers] = useState([]);
  const [loadingOffers, setLoadingOffers] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  
  // Student verification state
  const [collegeName, setCollegeName] = useState("");
  const [studentCardMock, setStudentCardMock] = useState("student_id_card.jpg");
  const [verifying, setVerifying] = useState(false);
  const [studentVerified, setStudentVerified] = useState(false);

  // Form payment mock
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [upiId, setUpiId] = useState("");
  const [paying, setPaying] = useState(false);

  const { movie, show, selectedSeats, snacks, appliedOffer } = bookingFlow;

  useEffect(() => {
    if (!show || selectedSeats.length === 0) {
      navigateTo("movies");
      return;
    }
    fetchOffers();
  }, [show, selectedSeats]);

  const fetchOffers = async () => {
    try {
      const res = await fetch(`${API_BASE}/offers`);
      const data = await res.json();
      if (data.success) {
        setOffers(data.offers);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingOffers(false);
    }
  };

  const getSeatPriceModifier = (type) => {
    if (type === "Silver") return 0;
    if (type === "Gold") return 30;
    if (type === "Platinum") return 70;
    return 0;
  };

  const getSeatPrice = () => {
    return selectedSeats.reduce((total, seat) => {
      return total + parseFloat(show.ticket_price) + getSeatPriceModifier(seat.seat_type);
    }, 0);
  };

  const calculateSnacksTotal = () => {
    return snacks.reduce((total, item) => total + parseFloat(item.price) * item.quantity, 0);
  };

  const seatPrice = getSeatPrice();
  const snacksTotal = calculateSnacksTotal();
  const subtotal = seatPrice + snacksTotal;

  // Discount calculation
  let discount = 0;
  if (appliedOffer) {
    // Note: Discounts are typically calculated only on ticket price or total subtotal.
    // We will calculate on ticket price as standard for theatres.
    discount = (seatPrice * appliedOffer.discount_percent) / 100;
  }

  const grandTotal = subtotal - discount;

  const handleApplyOffer = (offer) => {
    if (offer.offer_type === "Student Discount" && !studentVerified) {
      showToast("Please submit your Student ID verification first to unlock this offer", "warning");
      return;
    }
    applyCoupon(offer);
  };

  const handleVerifyStudent = async (e) => {
    e.preventDefault();
    if (!collegeName.trim()) {
      showToast("Please enter your college name", "warning");
      return;
    }
    setVerifying(true);
    const success = await submitStudentVerification(collegeName, studentCardMock);
    setVerifying(false);
    if (success) {
      setStudentVerified(true);
      // Auto-apply student offer if available in list
      const studentOffer = offers.find((o) => o.offer_type === "Student Discount");
      if (studentOffer) {
        applyCoupon(studentOffer);
      }
    }
  };

  const handlePay = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast("Please log in to complete booking", "error");
      navigateTo("auth");
      return;
    }

    if (paymentMethod === "UPI" && !upiId.trim()) {
      showToast("Please enter your UPI ID", "warning");
      return;
    }

    if (paymentMethod !== "UPI" && (!cardNumber || !expiry || !cvv)) {
      showToast("Please fill in card details", "warning");
      return;
    }

    setPaying(true);
    const result = await completeBookingAndPayment(paymentMethod);
    setPaying(false);

    if (result) {
      setBookingResult({
        bookingId: result.bookingId,
        movie,
        show,
        seats: selectedSeats,
        snacks,
        appliedOffer,
        subtotal,
        discount,
        grandTotal,
        paymentMethod,
        transactionId: "TXN_" + Date.now()
      });
      navigateTo("ticket");
    }
  };

  if (!show || selectedSeats.length === 0) return null;

  return (
    <div className="animate-fade-in" style={{ padding: "0 24px 48px 24px", display: "flex", flexDirection: "column", gap: "28px" }}>
      
      {/* Back navigation */}
      <button
        onClick={() => navigateTo("snacks")}
        className="btn-secondary"
        style={{ alignSelf: "flex-start", padding: "8px 16px", borderRadius: "8px", gap: "6px" }}
      >
        <ArrowLeft size={16} />
        <span>Back to Snacks</span>
      </button>

      <div style={{ display: "grid", gridTemplateColumns: "1.8fr 1.2fr", gap: "32px", alignItems: "start" }}>
        
        {/* Left Side: Offers, Student verification, and Payment */}
        <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
          
          {/* Offers list */}
          <div className="glass-panel" style={{ padding: "28px", borderRadius: "16px" }}>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
              <Tag size={20} style={{ color: "var(--primary)" }} />
              <span>Available Offers & Promotions</span>
            </h3>

            {loadingOffers ? (
              <p style={{ color: "var(--text-secondary)" }}>Loading offers...</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {offers.map((offer) => {
                  const isApplied = appliedOffer && appliedOffer.offer_id === offer.offer_id;
                  const isStudentDiscount = offer.offer_type === "Student Discount";
                  return (
                    <div
                      key={offer.offer_id}
                      className="glass-panel"
                      style={{
                        padding: "16px 20px",
                        borderRadius: "12px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        border: isApplied ? "1.5px solid var(--primary)" : "1px solid var(--border-glass)",
                        background: isApplied ? "rgba(124, 58, 237, 0.05)" : "rgba(255, 255, 255, 0.01)"
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <span style={{ fontSize: "1.05rem", fontWeight: 700, color: "#fff" }}>
                            {offer.offer_name}
                          </span>
                          <span className="badge badge-success">
                            {offer.discount_percent}% OFF
                          </span>
                        </div>
                        <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginTop: "6px" }}>
                          {offer.description}
                        </p>
                      </div>

                      <div style={{ marginLeft: "20px" }}>
                        {isApplied ? (
                          <button
                            onClick={removeCoupon}
                            className="btn-secondary"
                            style={{ padding: "8px 14px", fontSize: "0.8rem", borderRadius: "8px" }}
                          >
                            Remove
                          </button>
                        ) : (
                          <button
                            onClick={() => handleApplyOffer(offer)}
                            className="btn-primary"
                            style={{
                              padding: "8px 14px",
                              fontSize: "0.8rem",
                              borderRadius: "8px",
                              background: isStudentDiscount && !studentVerified ? "#374151" : undefined,
                              cursor: isStudentDiscount && !studentVerified ? "not-allowed" : "pointer"
                            }}
                          >
                            Apply
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Student Verification Upload details */}
          <div className="glass-panel" style={{ padding: "28px", borderRadius: "16px" }}>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "8px", display: "flex", alignItems: "center", gap: "8px" }}>
              <FileText size={20} style={{ color: "var(--primary)" }} />
              <span>Student ID Card Verification</span>
            </h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "20px" }}>
              Unlock flat 20% student discounts by providing your details. A mock record will be registered in our database.
            </p>

            {studentVerified ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "16px",
                  background: "rgba(16, 185, 129, 0.1)",
                  border: "1px solid rgba(16, 185, 129, 0.3)",
                  borderRadius: "10px",
                  color: "var(--success)"
                }}
              >
                <Check size={20} />
                <span style={{ fontWeight: 600 }}>Student ID Verified! 20% Discount unlocked.</span>
              </div>
            ) : (
              <form onSubmit={handleVerifyStudent} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div style={{ display: "flex", gap: "16px" }}>
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "6px" }}>
                    <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)" }}>College / School Name</label>
                    <input
                      type="text"
                      className="glass-input"
                      placeholder="e.g. DIT University"
                      value={collegeName}
                      onChange={(e) => setCollegeName(e.target.value)}
                    />
                  </div>
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "6px" }}>
                    <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)" }}>ID Card Image</label>
                    <input
                      type="text"
                      className="glass-input"
                      placeholder="mock_card.jpg"
                      disabled
                      value={studentCardMock}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={verifying}
                  className="btn-secondary"
                  style={{ alignSelf: "flex-start", padding: "10px 20px", borderRadius: "8px", fontWeight: 600 }}
                >
                  {verifying ? "Verifying..." : "Verify & Unlock Offer"}
                </button>
              </form>
            )}
          </div>

          {/* Payment Section */}
          <div className="glass-panel" style={{ padding: "28px", borderRadius: "16px" }}>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px" }}>
              <CreditCard size={20} style={{ color: "var(--primary)" }} />
              <span>Select Payment Method</span>
            </h3>

            <div style={{ display: "flex", gap: "12px", marginBottom: "24px" }}>
              {["UPI", "Credit Card", "Debit Card", "Net Banking"].map((method) => {
                const isActive = paymentMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className="glass-panel"
                    style={{
                      flex: 1,
                      padding: "12px 6px",
                      borderRadius: "10px",
                      fontSize: "0.85rem",
                      fontWeight: 600,
                      cursor: "pointer",
                      border: isActive ? "1.5px solid var(--primary)" : "1px solid var(--border-glass)",
                      background: isActive ? "rgba(124, 58, 237, 0.1)" : "var(--bg-card)",
                      color: isActive ? "#fff" : "var(--text-secondary)",
                      transition: "var(--transition)"
                    }}
                  >
                    {method}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handlePay} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {paymentMethod === "UPI" ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)" }}>UPI ID</label>
                  <input
                    type="text"
                    required
                    className="glass-input"
                    placeholder="username@okaxis"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                  />
                </div>
              ) : (
                <>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)" }}>Card Number</label>
                    <input
                      type="text"
                      required
                      className="glass-input"
                      placeholder="1234 5678 1234 5678"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                    />
                  </div>
                  <div style={{ display: "flex", gap: "16px" }}>
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "6px" }}>
                      <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)" }}>Expiry Date</label>
                      <input
                        type="text"
                        required
                        className="glass-input"
                        placeholder="MM/YY"
                        value={expiry}
                        onChange={(e) => setExpiry(e.target.value)}
                      />
                    </div>
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "6px" }}>
                      <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)" }}>CVV</label>
                      <input
                        type="password"
                        required
                        className="glass-input"
                        placeholder="123"
                        maxLength={3}
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value)}
                      />
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={paying}
                className="btn-primary"
                style={{
                  width: "100%",
                  padding: "16px",
                  borderRadius: "12px",
                  fontSize: "1.1rem",
                  marginTop: "16px",
                  boxShadow: "0 0 20px rgba(124, 58, 237, 0.45)"
                }}
              >
                {paying ? "Processing Transaction..." : `Pay ₹${grandTotal.toFixed(2)} & Confirm Booking`}
              </button>
            </form>
          </div>

        </div>

        {/* Right Side: Billing summary */}
        <div
          className="glass-panel"
          style={{
            padding: "28px",
            borderRadius: "16px",
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            position: "sticky",
            top: "100px",
          }}
        >
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, borderBottom: "1px solid var(--border-glass)", paddingBottom: "12px" }}>
            Order Summary
          </h3>

          {/* Ticket Booking details summary */}
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>Movie</span>
            <p style={{ fontWeight: 600, color: "#fff" }}>{movie.movie_name}</p>
            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "2px" }}>
              {show.screen_name} • {show.show_time.substring(0, 5)} • Seats: {selectedSeats.map(s => s.seat_number).join(", ")}
            </p>
          </div>

          <div style={{ height: "1px", background: "var(--border-glass)" }}></div>

          {/* Detailed Calculations List */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "0.9rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-secondary)" }}>Ticket Price ({selectedSeats.length} Seats)</span>
              <span>₹{seatPrice.toFixed(2)}</span>
            </div>

            {snacks.length > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Snack Add-ons</span>
                <span>₹{snacksTotal.toFixed(2)}</span>
              </div>
            )}

            {appliedOffer && (
              <div style={{ display: "flex", justifyContent: "space-between", color: "var(--success)" }}>
                <span>Discount ({appliedOffer.offer_name})</span>
                <span>-₹{discount.toFixed(2)}</span>
              </div>
            )}
          </div>

          <div style={{ height: "1px", background: "var(--border-glass)" }}></div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "1rem", fontWeight: 700 }}>Total Amount:</span>
            <span style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--success)" }}>
              ₹{grandTotal.toFixed(2)}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              gap: "8px",
              padding: "12px",
              background: "rgba(124, 58, 237, 0.05)",
              border: "1px solid rgba(124, 58, 237, 0.15)",
              borderRadius: "8px",
              fontSize: "0.75rem",
              color: "var(--text-secondary)",
              alignItems: "center"
            }}
          >
            <ShieldAlert size={14} style={{ color: "var(--primary)" }} />
            <span>Mock payment execution safe environment. No actual money charged.</span>
          </div>

        </div>

      </div>
    </div>
  );
}
