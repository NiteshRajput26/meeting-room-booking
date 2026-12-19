
const API = "/api";

const bookingForm = document.getElementById("bookingForm");
const roomSelect = document.getElementById("roomId");
const roomsDiv = document.getElementById("rooms");
const bookingsDiv = document.getElementById("bookings");
const message = document.getElementById("message");
const bookingDate = document.getElementById("bookingDate");

bookingDate.value = new Date().toISOString().slice(0, 10);

async function request(url, options = {}) {
  const response = await fetch(API + url, options);
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Something went wrong");
  }

  return result.data;
}

async function loadRooms() {
  try {
    const rooms = await request("/rooms");

    roomSelect.innerHTML = '<option value="">Select a room</option>';
    roomsDiv.innerHTML = "";

    rooms.forEach(room => {
      roomSelect.innerHTML += `
        <option value="${room.id}">
          ${room.name} (${room.capacity} people)
        </option>`;

      roomsDiv.innerHTML += `
        <div class="room">
          <strong>${room.name}</strong>
          <p>Capacity: ${room.capacity} | Floor: ${room.floor}</p>
          <p>Amenities: ${room.amenities.join(", ") || "None"}</p>
        </div>`;
    });
  } catch (error) {
    roomsDiv.textContent = error.message;
  }
}

async function loadBookings() {
  try {
    const bookings = await request(
      `/bookings?date=${bookingDate.value}`
    );

    bookingsDiv.innerHTML = "";

    if (!bookings.length) {
      bookingsDiv.textContent = "No bookings found.";
      return;
    }

    bookings.forEach(booking => {
      const div = document.createElement("div");
      div.className = "booking";

      const title = document.createElement("strong");
      title.textContent = booking.title;

      const details = document.createElement("p");
      details.textContent =
        `${booking.roomName} | ${booking.organizerEmail} | ` +
        `${booking.startTime} - ${booking.endTime} | ${booking.status}`;

      div.append(title, details);

      if (booking.status === "confirmed") {
        const button = document.createElement("button");
        button.textContent = "Cancel";

        button.onclick = () => cancelBooking(booking.id);
        div.appendChild(button);
      }

      bookingsDiv.appendChild(div);
    });
  } catch (error) {
    bookingsDiv.textContent = error.message;
  }
}

bookingForm.addEventListener("submit", async event => {
  event.preventDefault();
  message.textContent = "";

  try {
    await request("/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roomId: Number(roomSelect.value),
        title: document.getElementById("title").value,
        organizerEmail: document.getElementById("organizerEmail").value,
        attendees: Number(document.getElementById("attendees").value),
        startTime: new Date(
          document.getElementById("startTime").value
        ).toISOString(),
        endTime: new Date(
          document.getElementById("endTime").value
        ).toISOString()
      })
    });

    message.textContent = "Booking created successfully!";
    bookingForm.reset();
    await loadBookings();
  } catch (error) {
    message.textContent = error.message;
  }
});

async function cancelBooking(id) {
  if (!confirm("Are you sure you want to cancel this booking?")) return;

  try {
    await request(`/bookings/${id}`, { method: "DELETE" });
    message.textContent = "Booking cancelled successfully.";
    await loadBookings();
  } catch (error) {
    message.textContent = error.message;
  }
}

bookingDate.addEventListener("change", loadBookings);

loadRooms();
loadBookings();
