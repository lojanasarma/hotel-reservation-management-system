const Room = require('../models/Room');
const Reservation = require('../models/Reservation');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const uploadToCloudinary = require('../utils/cloudinaryUpload');
const DAY_MS = 24 * 60 * 60 * 1000;

const listRooms = asyncHandler(async (request, response) => {
  const { q, type, minPrice, maxPrice, guests, checkIn, checkOut, page = '1', limit = '12' } = request.query;
  const pageNumber = Math.max(1, Number.parseInt(page, 10) || 1);
  const pageSize = Math.min(40, Math.max(1, Number.parseInt(limit, 10) || 12));
  const filter = { isActive: true };

  if (type) filter.roomType = type;
  if (guests && Number.isFinite(Number(guests))) filter.capacity = { $gte: Number(guests) };
  if (minPrice || maxPrice) {
    filter.pricePerNight = {};
    if (minPrice && Number.isFinite(Number(minPrice))) filter.pricePerNight.$gte = Number(minPrice);
    if (maxPrice && Number.isFinite(Number(maxPrice))) filter.pricePerNight.$lte = Number(maxPrice);
  }
  if (q) {
    const safeQuery = String(q).slice(0, 60).replace(/[.*+?^{}()|[\]\\$]/g, '\\$&');
    filter.$or = [
      { roomNumber: { $regex: safeQuery, $options: 'i' } },
      { description: { $regex: safeQuery, $options: 'i' } },
      { roomType: { $regex: safeQuery, $options: 'i' } },
    ];
  }

  if (checkIn || checkOut) {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    if (!checkIn || !checkOut || !Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end - start < DAY_MS) {
      throw new HttpError(400, 'Enter a valid check-in and check-out date range.', 'INVALID_DATES');
    }
    const occupied = await Reservation.find({
      status: { $in: ['pending', 'approved'] },
      checkIn: { $lt: end },
      checkOut: { $gt: start },
    }).distinct('room');
    filter._id = { $nin: occupied };
  }

  const [rooms, total] = await Promise.all([
    Room.find(filter).sort({ pricePerNight: 1, roomNumber: 1 }).skip((pageNumber - 1) * pageSize).limit(pageSize),
    Room.countDocuments(filter),
  ]);
  response.json({ data: { rooms, pagination: { page: pageNumber, limit: pageSize, total, pages: Math.ceil(total / pageSize) } } });
});

const getRoom = asyncHandler(async (request, response) => {
  const room = await Room.findOne({ _id: request.params.id, isActive: true });
  if (!room) throw new HttpError(404, 'Room not found.', 'ROOM_NOT_FOUND');
  response.json({ data: { room } });
});

const createRoom = asyncHandler(async (request, response) => {
  const body = { ...request.body };
  if (typeof body.amenities === 'string') {
    try { body.amenities = JSON.parse(body.amenities); } catch (_error) {
      body.amenities = body.amenities.split(',').map((item) => item.trim()).filter(Boolean);
    }
  }
  if (request.file) body.imageUrl = await uploadToCloudinary(request.file.buffer);
  const room = await Room.create(body);
  response.status(201).json({ data: { room } });
});

const updateRoom = asyncHandler(async (request, response) => {
  const body = { ...request.body };
  if (typeof body.amenities === 'string') {
    try { body.amenities = JSON.parse(body.amenities); } catch (_error) {
      body.amenities = body.amenities.split(',').map((item) => item.trim()).filter(Boolean);
    }
  }
  if (request.file) body.imageUrl = await uploadToCloudinary(request.file.buffer);
  const room = await Room.findByIdAndUpdate(request.params.id, body, { new: true, runValidators: true });
  if (!room) throw new HttpError(404, 'Room not found.', 'ROOM_NOT_FOUND');
  response.json({ data: { room } });
});

const deleteRoom = asyncHandler(async (request, response) => {
  const room = await Room.findById(request.params.id);
  if (!room) throw new HttpError(404, 'Room not found.', 'ROOM_NOT_FOUND');

  const hasReservations = await Reservation.exists({
    room: room.id,
    status: { $in: ['pending', 'approved'] },
    checkOut: { $gt: new Date() },
  });
  if (hasReservations) {
    throw new HttpError(409, 'This room has upcoming reservations. Deactivate it instead.', 'ROOM_HAS_RESERVATIONS');
  }

  room.isActive = false;
  await room.save();
  response.json({ data: { message: 'Room deactivated.' } });
});

module.exports = { listRooms, getRoom, createRoom, updateRoom, deleteRoom };
