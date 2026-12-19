# Meeting Room Booking System

A simple web application for booking meeting rooms. Users can view available rooms, create bookings, check existing reservations, and cancel bookings.

Technologies Used

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MySQL 8
- **API Testing:** Thunder Client
- **Database Setup:** Docker

 Features

- View all meeting rooms with their capacity, floor, and amenities.
- Create a meeting room booking.
- View bookings by date.
- Check room availability for a selected time.
- Cancel existing bookings.
- Prevent overlapping bookings for the same room.
- Validate booking duration, meeting time, and room capacity.
- Limit each organizer to three confirmed bookings per day.


## Getting Started

### 1. Install dependencies

```bash
npm install


### 2. Start MySQL using Docker

```bash
docker compose up -d
```

Make sure the MySQL container is running before starting the application.

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3307
DB_USER=appuser
DB_PASSWORD=app123
DB_NAME=meeting_room_booking
```

Update these values if your database configuration is different.

### 4. Start the application

For development:

```bash
npm run dev
```

For normal execution:

```bash
npm start
```

The application will run at:

http://localhost:5000

API Endpoints

| Method | Endpoint | Description |

| GET | `/api/rooms` | Get all meeting rooms |
| GET | `/api/bookings?date=YYYY-MM-DD` | Get bookings for a date |
| POST | `/api/bookings` | Create a booking |
| DELETE | `/api/bookings/:id` | Cancel a booking |
| GET | `/api/availability` | Check available rooms |
| GET | `/api/health` | Check API and database connection |

Create Booking Example

**POST** `/api/bookings`

json
{
  "roomId": 1,
  "title": "Project Discussion",
  "organizerEmail": "user@example.com",
  "attendees": 3,
  "startTime": "-",
  "endTime": "-"
}


Booking Rules

- Meeting duration must be between 15 minutes and 4 hours.
- Book