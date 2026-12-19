
const pool = require("../config/db");

async function getAllBookings(date, roomId) {
  let sql = `
    SELECT b.*, r.name AS roomName, r.capacity
    FROM bookings b
    JOIN rooms r ON r.id = b.roomId
    WHERE DATE(b.startTime) = ?
  `;

  const params = [date];

  if (roomId) {
    sql += " AND b.roomId = ?";
    params.push(roomId);
  }

  sql += " ORDER BY b.startTime";

  const [rows] = await pool.query(sql, params);
  return rows;
}

async function createBooking(data) {
  const {
    roomId, title, organizerEmail, attendees,
    startTime, endTime
  } = data;

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [rooms] = await connection.query(
      "SELECT * FROM rooms WHERE id = ? FOR UPDATE",
      [roomId]
    );

    if (!rooms.length) {
      throw Object.assign(new Error("Room not found"), { status: 404 });
    }

    const room = rooms[0];
    const start = new Date(startTime);
    const end = new Date(endTime);
    const now = new Date();

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(organizerEmail || "") ||
      !Number.isInteger(attendees) ||
      attendees < 1 ||
      attendees > room.capacity
    ) {
      throw Object.assign(
        new Error("Invalid booking details or room capacity exceeded"),
        { status: 400 }
      );
    }

    if (
      !startTime || !endTime ||
      isNaN(start.getTime()) ||
      isNaN(end.getTime()) ||
      end <= start ||
      start <= now ||
      start.getUTCDate() !== end.getUTCDate() ||
      start.getUTCMonth() !== end.getUTCMonth() ||
      start.getUTCFullYear() !== end.getUTCFullYear() ||
      start.getUTCMinutes() % 15 !== 0 ||
      end.getUTCMinutes() % 15 !== 0 ||
      start.getUTCSeconds() !== 0 ||
      end.getUTCSeconds() !== 0 ||
      start.getUTCMilliseconds() !== 0 ||
      end.getUTCMilliseconds() !== 0
    ) {
      throw Object.assign(new Error("Invalid booking time"), { status: 400 });
    }

    const duration = (end - start) / 60000;
    const startHour = start.getUTCHours() + start.getUTCMinutes() / 60;
    const endHour = end.getUTCHours() + end.getUTCMinutes() / 60;

    if (
      duration < 15 ||
      duration > 240 ||
      startHour < 8 ||
      endHour > 20
    ) {
      throw Object.assign(
        new Error("Booking must be 15 minutes to 4 hours, between 08:00 and 20:00 UTC"),
        { status: 400 }
      );
    }

    const mysqlStart = start.toISOString().slice(0, 19).replace("T", " ");
    const mysqlEnd = end.toISOString().slice(0, 19).replace("T", " ");

    const [overlaps] = await connection.query(
      `SELECT id FROM bookings
       WHERE roomId = ?
       AND status = 'confirmed'
       AND startTime < ?
       AND endTime > ?`,
      [roomId, mysqlEnd, mysqlStart]
    );

    if (overlaps.length) {
      throw Object.assign(
        new Error("Room is already booked for this time"),
        { status: 409 }
      );
    }

    const [daily] = await connection.query(
      `SELECT COUNT(*) AS total FROM bookings
       WHERE organizerEmail = ?
       AND status = 'confirmed'
       AND DATE(startTime) = DATE(?)`,
      [organizerEmail, mysqlStart]
    );

    if (daily[0].total >= 3) {
      throw Object.assign(
        new Error("Maximum 3 bookings per organizer per day"),
        { status: 409 }
      );
    }

    const [result] = await connection.query(
      `INSERT INTO bookings
       (roomId, title, organizerEmail, attendees, startTime, endTime)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        roomId,
        title.trim(),
        organizerEmail,
        attendees,
        mysqlStart,
        mysqlEnd
      ]
    );

    await connection.commit();

    return {
      id: result.insertId,
      ...data,
      title: title.trim(),
      status: "confirmed"
    };

  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function cancelBooking(id) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [rows] = await connection.query(
      "SELECT * FROM bookings WHERE id = ? FOR UPDATE",
      [id]
    );

    if (!rows.length) {
      throw Object.assign(new Error("Booking not found"), { status: 404 });
    }

    const booking = rows[0];

    if (booking.status === "cancelled") {
      await connection.commit();
      return booking;
    }

    const start = new Date(
      `${booking.startTime.toISOString().slice(0, 10)}T${booking.startTime.toISOString().slice(11, 19)}Z`
    );

    if (start <= new Date()) {
      throw Object.assign(
        new Error("Cannot cancel a booking after it has started"),
        { status: 409 }
      );
    }

    await connection.query(
      "UPDATE bookings SET status = 'cancelled' WHERE id = ?",
      [id]
    );

    await connection.commit();

    return { ...booking, status: "cancelled" };

  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = {
  getAllBookings,
  createBooking,
  cancelBooking
};
