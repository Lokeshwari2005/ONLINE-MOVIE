require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

// Home API
app.get("/", (req, res) => {
    res.send("Movie Ticket Booking Backend Running");
});

// Register API
app.post("/register", (req, res) => {

    const { name, email, phone, password } = req.body;

    const sql = `
        INSERT INTO users (name, email, phone, password)
        VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [name, email, phone, password], (err, result) => {

        if (err) {
            console.log(err);
            if (err.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    success: false,
                    message: "Email is already registered"
                });
            }
            return res.status(500).json({
                success: false,
                message: "Registration Failed"
            });
        }

        res.status(201).json({
            success: true,
            message: "User Registered Successfully"
        });

    });

});


// Login API
app.post("/login", (req, res) => {

    const { login, password } = req.body;

    const sql = `
        SELECT * FROM users
        WHERE (name = ? OR phone = ?)
        AND password = ?
    `;

    db.query(sql, [login, login, password], (err, result) => {

        if (err) {
            console.log(err);
            return res.status(500).json({
                success: false,
                message: "Server Error"
            });
        }

        if (result.length > 0) {

            res.json({
                success: true,
                message: "Login Successful",
                user: result[0]
            });

        } else {

            res.status(401).json({
                success: false,
                message: "Invalid Username/Phone or Password"
            });

        }

    });

});

// ==============================
// Display Movies API
// ==============================

app.get("/movies", (req, res) => {

    const sql = "SELECT * FROM movies";

    db.query(sql, (err, result) => {

        if (err) {
            console.log(err);

            return res.status(500).json({
                success: false,
                message: "Unable to fetch movies"
            });
        }

        res.status(200).json({
            success: true,
            message: "Movies Retrieved Successfully",
            movies: result
        });

    });

});


// ==============================
// Display Screens API
// ==============================

app.get("/screens", (req, res) => {

    const sql = `
        SELECT
            s.screen_id,
            t.theatre_name,
            s.screen_name,
            m.movie_name,
            s.total_seats
        FROM screens s
        JOIN theatres t
            ON s.theatre_id = t.theatre_id
        JOIN movies m
            ON s.movie_id = m.movie_id;
    `;

    db.query(sql, (err, result) => {

        if (err) {
            console.log(err);

            return res.status(500).json({
                success: false,
                message: "Unable to fetch screens"
            });
        }

        res.status(200).json({
            success: true,
            message: "Screens Retrieved Successfully",
            screens: result
        });

    });

});


// ===============================
// Shows API
// ===============================

app.get("/shows", (req, res) => {

    const sql = `
        SELECT
            sh.show_id,
            m.movie_name,
            s.screen_name,
            sh.show_date,
            sh.show_time,
            sh.ticket_price
        FROM shows sh
        JOIN movies m
            ON sh.movie_id = m.movie_id
        JOIN screens s
            ON sh.screen_id = s.screen_id
        ORDER BY sh.show_time;
    `;

    db.query(sql, (err, result) => {

        if (err) {
            console.log(err);

            return res.status(500).json({
                success: false,
                message: "Unable to fetch shows"
            });
        }

        res.status(200).json({
            success: true,
            message: "Shows Retrieved Successfully",
            shows: result
        });

    });

});

// Seats API
app.get("/seats", (req, res) => {

    const sql = `
        SELECT *
        FROM seats
        ORDER BY seat_number;
    `;

    db.query(sql, (err, result) => {

        if (err) {
            console.log(err);
            return res.status(500).json({
                success: false,
                message: "Unable to fetch seats"
            });
        }

        res.status(200).json({
            success: true,
            message: "Seats Retrieved Successfully",
            seats: result
        });

    });

});

// ================================
// BOOK TICKET API
// ================================

app.post("/bookings", (req, res) => {

    const {
        user_id,
        show_id,
        seat_id,
        total_tickets,
        total_amount
    } = req.body;
console.log(req.body);
    // Check whether the seat is already booked
    const checkSeat = `
        SELECT * FROM seats
        WHERE seat_id = ? AND status = 'Available'
    `;

    db.query(checkSeat, [seat_id], (err, result) => {

        if (err) {
            console.log(err);

            return res.status(500).json({
                success: false,
                message: "Database Error"
            });
        }

        if (result.length === 0) {

            return res.status(400).json({
                success: false,
                message: "Seat Already Booked"
            });

        }

        // Insert booking
        const bookingSql = `
            INSERT INTO bookings
            (user_id, show_id, seat_id, total_tickets, total_amount)
            VALUES (?, ?, ?, ?, ?)
        `;

        db.query(
            bookingSql,
            [user_id, show_id, seat_id, total_tickets, total_amount],
            (err, bookingResult) => {

                if (err) {
                    console.log(err);

                    return res.status(500).json({
                        success: false,
                        message: "Booking Failed"
                    });
                }

                // Update seat status
                const updateSeat = `
                    UPDATE seats
                    SET status='Booked'
                    WHERE seat_id=?
                `;

                db.query(updateSeat, [seat_id], (err) => {

                    if (err) {
                        console.log(err);

                        return res.status(500).json({
                            success: false,
                            message: "Seat Update Failed"
                        });
                    }

                    res.status(201).json({
                        success: true,
                        message: "Ticket Booked Successfully",
                        booking_id: bookingResult.insertId
                    });

                });

            }
        );

    });

});
// Get Bookings by User ID API
app.get("/bookings/:userId", (req, res) => {
    const { userId } = req.params;

    const sql = `
        SELECT
            b.booking_id,
            b.user_id,
            b.seat_id,
            b.booking_date,
            b.total_tickets,
            b.total_amount,
            b.booking_status,
            sh.show_date,
            sh.show_time,
            sh.ticket_price,
            m.movie_name,
            m.poster,
            s.seat_number,
            s.seat_type,
            sc.screen_name,
            t.theatre_name,
            t.location
        FROM bookings b
        JOIN shows sh ON b.show_id = sh.show_id
        JOIN movies m ON sh.movie_id = m.movie_id
        JOIN seats s ON b.seat_id = s.seat_id
        JOIN screens sc ON sh.screen_id = sc.screen_id
        JOIN theatres t ON sc.theatre_id = t.theatre_id
        WHERE b.user_id = ?
        ORDER BY b.booking_date DESC;
    `;

    db.query(sql, [userId], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({
                success: false,
                message: "Unable to fetch bookings"
            });
        }

        res.status(200).json({
            success: true,
            message: "Bookings Retrieved Successfully",
            bookings: result
        });
    });
});

// Cancel Booking API
app.post("/bookings/cancel", (req, res) => {
    const { booking_id } = req.body;

    // 1. Get the seat_id and status of the booking
    const getBookingSql = `
        SELECT seat_id, booking_status FROM bookings WHERE booking_id = ?
    `;

    db.query(getBookingSql, [booking_id], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ success: false, message: "Database Error" });
        }

        if (result.length === 0) {
            return res.status(404).json({ success: false, message: "Booking not found" });
        }

        const { seat_id, booking_status } = result[0];

        if (booking_status === "Cancelled") {
            return res.status(400).json({ success: false, message: "Booking is already cancelled" });
        }

        // 2. Update booking status to 'Cancelled'
        const cancelBookingSql = `
            UPDATE bookings SET booking_status = 'Cancelled' WHERE booking_id = ?
        `;

        db.query(cancelBookingSql, [booking_id], (err) => {
            if (err) {
                console.log(err);
                return res.status(500).json({ success: false, message: "Failed to cancel booking" });
            }

            // 3. Update seat status back to 'Available'
            const updateSeatSql = `
                UPDATE seats SET status = 'Available' WHERE seat_id = ?
            `;

            db.query(updateSeatSql, [seat_id], (err) => {
                if (err) {
                    console.log(err);
                    return res.status(500).json({ success: false, message: "Failed to release seat" });
                }

                res.status(200).json({
                    success: true,
                    message: "Booking Cancelled Successfully"
                });
            });
        });
    });
});

// Get Snacks API
app.get("/snacks", (req, res) => {
    const sql = "SELECT * FROM snacks";

    db.query(sql, (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({
                success: false,
                message: "Unable to fetch snacks"
            });
        }

        res.status(200).json({
            success: true,
            message: "Snacks Retrieved Successfully",
            snacks: result
        });
    });
});

// Book Snack Orders API
app.post("/snack-orders", (req, res) => {
    const items = Array.isArray(req.body) ? req.body : [req.body];

    if (items.length === 0 || !items[0].booking_id) {
        return res.status(400).json({
            success: false,
            message: "Invalid snack order details provided"
        });
    }

    const values = items.map(item => [
        item.booking_id,
        item.snack_id,
        item.quantity,
        item.total
    ]);

    const sql = `
        INSERT INTO snack_orders (booking_id, snack_id, quantity, total)
        VALUES ?
    `;

    db.query(sql, [values], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({
                success: false,
                message: "Failed to place snack order"
            });
        }

        res.status(201).json({
            success: true,
            message: "Snack Order(s) Placed Successfully",
            affectedRows: result.affectedRows
        });
    });
});

// Get Offers API
app.get("/offers", (req, res) => {
    const sql = "SELECT * FROM offers";

    db.query(sql, (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({
                success: false,
                message: "Unable to fetch offers"
            });
        }

        res.status(200).json({
            success: true,
            message: "Offers Retrieved Successfully",
            offers: result
        });
    });
});

// Student Verification API
app.post("/student-verification", (req, res) => {
    const { user_id, college_name, id_card_image } = req.body;

    const sql = `
        INSERT INTO student_verification (user_id, college_name, id_card_image, verification_status)
        VALUES (?, ?, ?, 'Pending')
    `;

    db.query(sql, [user_id, college_name, id_card_image], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({
                success: false,
                message: "Failed to submit student verification"
            });
        }

        res.status(201).json({
            success: true,
            message: "Student Verification Submitted Successfully",
            verification_id: result.insertId
        });
    });
});

// Post Payments API
app.post("/payments", (req, res) => {
    const { booking_id, payment_method, transaction_id, amount, payment_status } = req.body;

    const sql = `
        INSERT INTO payments (booking_id, payment_method, transaction_id, amount, payment_status)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(sql, [booking_id, payment_method, transaction_id, amount, payment_status], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({
                success: false,
                message: "Payment Recording Failed"
            });
        }

        res.status(201).json({
            success: true,
            message: "Payment Recorded Successfully",
            payment_id: result.insertId
        });
    });
});

// Get Profile API
app.get("/profile/:userId", (req, res) => {
    const { userId } = req.params;

    const sql = `
        SELECT user_id, name, email, phone, profile_image, created_at
        FROM users
        WHERE user_id = ?
    `;

    db.query(sql, [userId], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({
                success: false,
                message: "Unable to fetch profile details"
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User Profile Not Found"
            });
        }

        res.status(200).json({
            success: true,
            message: "User Profile Retrieved Successfully",
            user: result[0]
        });
    });
});


// Export app for Vercel serverless functions
module.exports = app;

// Start Server (only when not running in production serverless environments)
if (process.env.NODE_ENV !== "production") {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log(`Server Running on Port ${PORT}`);
    });
}