
const availabilityService = require("../services/availabilityService");

async function getAvailability(req, res, next) {
  try {
    const { date, start, end, minCapacity } = req.query;

    const rooms = await availabilityService.getAvailability(
      date, start, end, minCapacity
    );

    res.status(200).json({
      success: true,
      data: rooms
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getAvailability };
