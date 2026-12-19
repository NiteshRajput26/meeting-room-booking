const pool = require("../config/db");

async function getAllRooms() {
    const [rooms] = await pool.query(
        "SELECT * FROM rooms ORDER BY floor, name"
    );
    
    return rooms.map((room)=>({
        ...room,
        amenities: typeof room.amenities === "string" ? JSON.parse(room.amenities): room.amenities
    }));
}

module.exports = { getAllRooms};