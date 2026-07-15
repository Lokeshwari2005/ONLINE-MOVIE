import React, { useState, useEffect } from "react";
import { useApp } from "./context/AppContext";
import Navbar from "./components/Navbar";
import Toast from "./components/Toast";
import AuthPage from "./pages/AuthPage";
import MoviesPage from "./pages/MoviesPage";
import MovieDetailsPage from "./pages/MovieDetailsPage";
import SeatSelectionPage from "./pages/SeatSelectionPage";
import SnacksPage from "./pages/SnacksPage";
import CheckoutPage from "./pages/CheckoutPage";
import TicketPage from "./pages/TicketPage";
import ProfilePage from "./pages/ProfilePage";

export default function App() {
  const { user } = useApp();
  const [currentPath, setCurrentPath] = useState("movies");
  
  // Final checkout transaction details passed to the printable E-Ticket
  const [bookingResult, setBookingResult] = useState(null);

  // Simple client-side router
  const navigateTo = (path) => {
    // Auth Guard check: redirect to auth page if not logged in for booking flows
    const protectedPaths = ["seat-selection", "snacks", "checkout", "ticket", "profile"];
    if (protectedPaths.includes(path) && !user) {
      setCurrentPath("auth");
    } else {
      setCurrentPath(path);
    }
  };

  // Sync back to top on path changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPath]);

  const renderPage = () => {
    switch (currentPath) {
      case "auth":
        return <AuthPage navigateTo={navigateTo} />;
      case "movies":
        return <MoviesPage navigateTo={navigateTo} />;
      case "movie-details":
        return <MovieDetailsPage navigateTo={navigateTo} />;
      case "seat-selection":
        return <SeatSelectionPage navigateTo={navigateTo} />;
      case "snacks":
        return <SnacksPage navigateTo={navigateTo} />;
      case "checkout":
        return <CheckoutPage navigateTo={navigateTo} setBookingResult={setBookingResult} />;
      case "ticket":
        return <TicketPage navigateTo={navigateTo} bookingResult={bookingResult} />;
      case "profile":
        return <ProfilePage navigateTo={navigateTo} />;
      default:
        return <MoviesPage navigateTo={navigateTo} />;
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Navbar currentPath={currentPath} navigateTo={navigateTo} />
      
      <main style={{ flex: 1, padding: "16px 0" }}>
        {renderPage()}
      </main>

      <Toast />
    </div>
  );
}
