import React, { createContext, useState, useEffect, useContext } from "react";

const AppContext = createContext();

const API_BASE = "http://localhost:5000";

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  const [bookingFlow, setBookingFlow] = useState({
    movie: null,
    show: null,
    selectedSeats: [],
    snacks: [], // { snack_id, snack_name, price, quantity }
    appliedOffer: null,
    college_name: "",
    id_card_image: ""
  });

  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const loginUser = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    showToast(`Welcome back, ${userData.name}!`);
  };

  const logoutUser = () => {
    setUser(null);
    localStorage.removeItem("user");
    setBookingFlow({
      movie: null,
      show: null,
      selectedSeats: [],
      snacks: [],
      appliedOffer: null,
      college_name: "",
      id_card_image: ""
    });
    showToast("Logged out successfully", "warning");
  };

  const setMovieSelection = (movie) => {
    setBookingFlow((prev) => ({
      ...prev,
      movie,
      show: null,
      selectedSeats: [],
      snacks: [],
      appliedOffer: null
    }));
  };

  const setShowSelection = (show) => {
    setBookingFlow((prev) => ({
      ...prev,
      show,
      selectedSeats: [],
      snacks: [],
      appliedOffer: null
    }));
  };

  const selectSeatToggle = (seat) => {
    setBookingFlow((prev) => {
      const alreadySelected = prev.selectedSeats.some((s) => s.seat_id === seat.seat_id);
      let updatedSeats;
      if (alreadySelected) {
        updatedSeats = prev.selectedSeats.filter((s) => s.seat_id !== seat.seat_id);
      } else {
        // Allow selecting multiple seats
        updatedSeats = [...prev.selectedSeats, seat];
        showToast(`Selected Seat ${seat.seat_number}`);
      }
      return { ...prev, selectedSeats: updatedSeats };
    });
  };

  const updateSnackQuantity = (snack, change) => {
    setBookingFlow((prev) => {
      const existing = prev.snacks.find((s) => s.snack_id === snack.snack_id);
      let updatedSnacks;
      
      if (existing) {
        const newQty = existing.quantity + change;
        if (newQty <= 0) {
          updatedSnacks = prev.snacks.filter((s) => s.snack_id !== snack.snack_id);
        } else {
          updatedSnacks = prev.snacks.map((s) =>
            s.snack_id === snack.snack_id ? { ...s, quantity: newQty } : s
          );
        }
      } else if (change > 0) {
        updatedSnacks = [...prev.snacks, { ...snack, quantity: change }];
      } else {
        updatedSnacks = prev.snacks;
      }
      return { ...prev, snacks: updatedSnacks };
    });
  };

  const applyCoupon = (offer) => {
    setBookingFlow((prev) => ({ ...prev, appliedOffer: offer }));
    showToast(`Applied offer: ${offer.offer_name}`);
  };

  const removeCoupon = () => {
    setBookingFlow((prev) => ({ ...prev, appliedOffer: null }));
    showToast("Offer removed", "warning");
  };

  const submitStudentVerification = async (collegeName, idCardMock) => {
    if (!user) return false;
    try {
      const res = await fetch(`${API_BASE}/student-verification`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.user_id,
          college_name: collegeName,
          id_card_image: idCardMock
        })
      });
      const data = await res.json();
      if (data.success) {
        setBookingFlow(prev => ({
          ...prev,
          college_name: collegeName,
          id_card_image: idCardMock
        }));
        showToast("Student verification details submitted!");
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      showToast("Verification submission failed", "error");
      return false;
    }
  };

  const completeBookingAndPayment = async (paymentMethod) => {
    if (!user || !bookingFlow.show || bookingFlow.selectedSeats.length === 0) {
      showToast("Missing checkout details", "error");
      return null;
    }

    const ticketPrice = parseFloat(bookingFlow.show.ticket_price);
    const numSeats = bookingFlow.selectedSeats.length;

    // Calculate seat total summing modifiers (Gold +30, Platinum +70)
    let seatTotal = 0;
    bookingFlow.selectedSeats.forEach(seat => {
      const modifier = seat.seat_type === "Gold" ? 30 : seat.seat_type === "Platinum" ? 70 : 0;
      seatTotal += ticketPrice + modifier;
    });

    let finalAmount = seatTotal;

    // Apply offer discount
    if (bookingFlow.appliedOffer) {
      const discount = (seatTotal * bookingFlow.appliedOffer.discount_percent) / 100;
      finalAmount -= discount;
    }

    try {
      // 1. Book all seats in parallel
      const bookingPromises = bookingFlow.selectedSeats.map(async (seat) => {
        const modifier = seat.seat_type === "Gold" ? 30 : seat.seat_type === "Platinum" ? 70 : 0;
        const seatAmount = ticketPrice + modifier;
        // Proportionate share of discount for this seat
        const seatShare = seatAmount / seatTotal;
        const seatFinalAmount = seatAmount - (bookingFlow.appliedOffer ? (seatTotal * bookingFlow.appliedOffer.discount_percent / 100) * seatShare : 0);

        const bookingRes = await fetch(`${API_BASE}/bookings`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_id: user.user_id,
            show_id: bookingFlow.show.show_id,
            seat_id: seat.seat_id,
            total_tickets: 1,
            total_amount: seatFinalAmount.toFixed(2)
          })
        });

        const bookingData = await bookingRes.json();
        if (!bookingData.success) {
          throw new Error(bookingData.message || `Failed to book seat ${seat.seat_number}`);
        }
        return bookingData.booking_id;
      });

      const bookingIds = await Promise.all(bookingPromises);
      const primaryBookingId = bookingIds[0];

      // 2. Submit snack orders if any (link to primary booking)
      if (bookingFlow.snacks.length > 0) {
        const snackOrdersBody = bookingFlow.snacks.map(item => ({
          booking_id: primaryBookingId,
          snack_id: item.snack_id,
          quantity: item.quantity,
          total: (parseFloat(item.price) * item.quantity).toFixed(2)
        }));

        await fetch(`${API_BASE}/snack-orders`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(snackOrdersBody)
        });
      }

      // 3. Record payment linked to primary booking
      const paymentRes = await fetch(`${API_BASE}/payments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          booking_id: primaryBookingId,
          payment_method: paymentMethod,
          transaction_id: "TXN_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
          amount: finalAmount.toFixed(2),
          payment_status: "Success"
        })
      });

      const paymentData = await paymentRes.json();
      if (paymentData.success) {
        showToast("Payment Successful! Enjoy your movie.");
        return { bookingId: primaryBookingId, bookingIds, amount: finalAmount };
      }

      showToast("Payment recording failed but tickets booked", "warning");
      return { bookingId: primaryBookingId, bookingIds, amount: finalAmount };

    } catch (err) {
      console.error(err);
      showToast(err.message || "Checkout transaction failed", "error");
      return null;
    }
  };

  return (
    <AppContext.Provider
      value={{
        API_BASE,
        user,
        bookingFlow,
        toast,
        loginUser,
        logoutUser,
        setMovieSelection,
        setShowSelection,
        selectSeatToggle,
        updateSnackQuantity,
        applyCoupon,
        removeCoupon,
        submitStudentVerification,
        completeBookingAndPayment,
        showToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
