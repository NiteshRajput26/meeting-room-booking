
# Meeting Room Booking System

A simple full-stack meeting room booking application.

## Tech Stack
- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express.js
- Database: MySQL 8
- API Testing: Thunder Client

## Setup

1. Install dependencies:

   npm install

2. Start MySQL using Docker:

   docker compose up -d

3. Configure `.env` with database credentials.

4. Start the application:

   npm run dev

5. Open:

   http://localhost:5000

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/rooms | Get all rooms |
| GET | /api/bookings?date=YYYY-MM-DD | Get bookings |
| POST | /api/bookings | Create booking |
| DELETE | /api/bookings/:id | Cancel booking |
| GET | /api/availability | Check available rooms |

## Booking Rules

- Booking duration: 15 minutes to 4 hours.
- Booking hours: 08:00–20:00 UTC.
- Bookings must use 15-minute intervals.
- No overlapping confirmed bookings.
- Maximum 3 confirmed bookings per organizer per day.
- Attendees cannot exceed room capacity.
- Started bookings cannot be cancelled.
