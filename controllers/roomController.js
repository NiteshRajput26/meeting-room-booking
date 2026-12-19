const roomService = require("../services/roomService");

async function getRooms(req,res,next) {
    try {
        const rooms = await roomService.getAllRooms();

        res.status(200).json({
            success: true,
            data: rooms
        });
    } catch (error) {
        next(error);
    }
}

module.exports = { getRooms};