const express = require('express');
const router = express.Router();
// ✅ Correct relative path from routes to controllers
const amenityController = require('../controllers/amenityController');
const { verifyToken } = require('../../middleware/authMiddleware');

router.get('/', verifyToken, amenityController.getAmenities);
router.post('/book', verifyToken, amenityController.createBooking);
router.get('/my-bookings', verifyToken, amenityController.getUserBookings);
router.patch('/bookings/:id', verifyToken, amenityController.updateBookingStatus);

module.exports = router;