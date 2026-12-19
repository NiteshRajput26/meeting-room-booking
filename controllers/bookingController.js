
const bookingService = require("../services/bookingService");

async function getBookings(req, res, next) {
  try {
    const { date, roomId } = req.query;

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({
        success: false,
        message: "A valid date (YYYY-MM-DD) is required"
      });
    }

    const bookings = await bookingService.getAllBookings(date, roomId);

    res.status(200).json({ success: true, data: bookings });
  } catch (error) {
    next(error);
  }
}

async function createBooking(req, res, next) {
  try {
    const booking = await bookingService.createBooking(req.body);

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking
    });
  } catch (error) {
    next(error);
  }
}

async function cancelBooking(req, res, next) {
  try {
    const booking = await bookingService.cancelBooking(req.params.id);

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getBookings,
  createBooking,
  cancelBooking
};
