
const pool = require("../config/db");

async function getAvailability(date, start, end, minCapacity = 1) {
  const startTime = new Date(start);
  const endTime = new Date(end);

  if (
    !date ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    isNaN(startTime.getTime()) ||
    isNaN(endTime.getTime()) ||
    endTime <= startTime ||
    startTime.toISOString().slice(0, 10) !== date ||
    endTime.toISOString().slice(0, 10) !== date ||
    !Number.isInteger(Number(minCapacity)) ||
    Number(minCapacity) < 1
  ) {
    throw Object.assign(new Error("Invalid availability parameters"), {
      status: 400
    });
  }

  const mysqlStart = startTime.toISOString().slice(0, 19).replace("T", " ");
  const mysqlEnd = endTime.toISOString().slice(0, 19).replace("T", " ");

  const [rooms] = await pool.query(
    `SELECT r.* FROM rooms r
     WHERE r.capacity >= ?
     AND NOT EXISTS (
       SELECT 1 FROM bookings b
       WHERE b.roomId = r.id
       AND b.status = 'confirmed'
       AND b.startTime < ?
       AND b.endTime > ?
     )
     ORDER BY r.capacity`,
    [Number(minCapacity), mysqlEnd, mysqlStart]
  );

  return rooms.map(room => ({
    ...room,
    amenities: typeof room.amenities === "string"
      ? JSON.parse(room.amenities)
      : room.amenities
  }));
}

module.exports = { getAvailability };
