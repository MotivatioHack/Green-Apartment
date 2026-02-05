// ✅ Corrected path to reach the root config/db from user/controllers/
const db = require('../../config/db');

/**
 * Fetch all amenities
 */
exports.getAmenities = async (req, res) => {
    try {
        const [amenities] = await db.execute('SELECT * FROM amenities WHERE status != "closed"');
        res.status(200).json(amenities);
    } catch (error) {
        console.error("❌ Get Amenities Error:", error.message);
        res.status(500).json({ message: "Error fetching amenities" });
    }
};

/**
 * Create a new booking
 */


exports.createBooking = async (req, res) => {
    try {
        const { amenity_id, booking_date, time_slot } = req.body;
        const user_id = req.user.id;

        /**
         * 🚨 DUPLICATE & OVERLAP PREVENTION
         * We check for ANY booking (Pending or Approved) for this slot.
         */
        const [existing] = await db.execute(
            `SELECT status, user_id FROM amenity_bookings 
             WHERE amenity_id = ? AND booking_date = ? 
             AND (time_slot = ? OR time_slot = 'full-day' OR ? = 'full-day')
             AND status IN ('Pending', 'Approved')`,
            [amenity_id, booking_date, time_slot, time_slot]
        );

        if (existing.length > 0) {
            const conflict = existing[0];
            
            // Scenario 1: The current user is trying to book the same thing again
            if (conflict.user_id === user_id) {
                return res.status(400).json({ 
                    message: "You have already requested/booked this slot. Check 'My Bookings'." 
                });
            }

            // Scenario 2: Another user has already taken/requested the slot
            return res.status(409).json({ 
                message: "This slot is currently unavailable or has a pending request." 
            });
        }

        // 2. Insert new booking since it's truly unique
        await db.execute(
            'INSERT INTO amenity_bookings (amenity_id, user_id, booking_date, time_slot, status) VALUES (?, ?, ?, ?, "Pending")',
            [amenity_id, user_id, booking_date, time_slot]
        );

        res.status(201).json({ message: "Booking request submitted successfully!" });
    } catch (error) {
        console.error("❌ Create Booking Error:", error.message);
        res.status(500).json({ message: "Error processing booking" });
    }
};

/**
 * Get bookings for the logged-in user
 */
exports.getUserBookings = async (req, res) => {
    try {
        const userId = req.user.id;
        const [bookings] = await db.execute(`
            SELECT ab.*, a.name as amenity_name 
            FROM amenity_bookings ab 
            JOIN amenities a ON ab.amenity_id = a.id 
            WHERE ab.user_id = ? 
            ORDER BY ab.booking_date DESC`, 
            [userId]
        );
        res.status(200).json(bookings);
    } catch (error) {
        console.error("❌ Get User Bookings Error:", error.message);
        res.status(500).json({ message: "Error fetching your bookings" });
    }
};

/**
 * Admin: Update booking status (Approve/Reject)
 */
exports.updateBookingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, admin_remark } = req.body;

        if (req.user.role !== 'ADMIN') {
            return res.status(403).json({ message: "Unauthorized access" });
        }

        await db.execute(
            'UPDATE amenity_bookings SET status = ?, admin_remark = ? WHERE id = ?',
            [status, admin_remark, id]
        );

        res.status(200).json({ message: `Booking ${status.toLowerCase()} successfully.` });
    } catch (error) {
        console.error("❌ Update Booking Error:", error.message);
        res.status(500).json({ message: "Error updating booking status" });
    }
};