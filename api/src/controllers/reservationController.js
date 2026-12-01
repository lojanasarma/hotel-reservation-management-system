const Reservation = require('../models/Reservation');
const Room = require('../models/Room');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');

const DAY_MS = 24 * 60 * 60 * 1000;

function parseStay(checkInValue, checkOutValue) {
  const checkIn = new Date(checkInValue);
  const checkOut = new Date(checkOutValue);
  if (!Number.isFinite(checkIn.getTime()) || !Number.isFinite(checkOut.getTime())) {
    throw new HttpError(400, 'Enter valid check-in and check-out dates.', 'INVALID_DATES');
  }
  const nights = Math.ceil((checkOut - checkIn) / DAY_MS);
  if (nights < 1) throw new HttpError(400, 'Check-out must be after check-in.', 'INVALID_STAY');
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (checkIn < today) throw new HttpError(400, 'Check-in cannot be in the past.', 'PAST_CHECK_IN');
  return { checkIn, checkOut, nights };
}

function overlapFilter(roomId, checkIn, checkOut, excludingId) {
  const filter = {
    room: roomId,
    status: { $in: ['pending', 'approved'] },
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn },
  };
  if (excludingId) filter._id = { $ne: excludingId };
  return filter;
}

const createReservation = asyncHandler(async (request, response) => {
  const { roomId, checkIn: checkInValue, checkOut: checkOutValue, guestCount, specialRequests = '' } = request.body;
  const { checkIn, checkOut, nights } = parseStay(checkInValue, checkOutValue);
  const count = Number(guestCount);
  if (!Number.isInteger(count) || count < 1) throw new HttpError(400, 'Guest count must be at least one.', 'INVALID_GUEST_COUNT');

  const room = await Room.findOne({ _id: roomId, isActive: true });
  if (!room) throw new HttpError(404, 'Room not found or unavailable.', 'ROOM_NOT_FOUND');
  if (count > room.capacity) throw new HttpError(400, `This room allows up to ${room.capacity} guests.`, 'CAPACITY_EXCEEDED');

  const conflict = await Reservation.exists(overlapFilter(room.id, checkIn, checkOut));
  if (conflict) throw new HttpError(409, 'This room is already reserved for some of those dates.', 'DATES_UNAVAILABLE');

  const reservation = await Reservation.create({
    guest: request.user.id,
    room: room.id,
    checkIn,
    checkOut,
    guestCount: count,
    pricePerNight: room.pricePerNight,
    totalPrice: room.pricePerNight * nights,
    specialRequests,
  });
  await reservation.populate('room', 'roomNumber roomType imageUrl');
  response.status(201).json({ data: { reservation } });
});

const listMyReservations = asyncHandler(async (request, response) => {
  const reservations = await Reservation.find({ guest: request.user.id })
    .populate('room', 'roomNumber roomType imageUrl pricePerNight')
    .sort({ createdAt: -1 });
  response.json({ data: { reservations } });
});

const cancelReservation = asyncHandler(async (request, response) => {
  const reservation = await Reservation.findOne({ _id: request.params.id, guest: request.user.id });
  if (!reservation) throw new HttpError(404, 'Reservation not found.', 'RESERVATION_NOT_FOUND');
  if (!['pending', 'approved'].includes(reservation.status)) {
    throw new HttpError(409, 'This reservation can no longer be cancelled.', 'CANNOT_CANCEL');
  }
  if (reservation.checkIn <= new Date()) {
    throw new HttpError(409, 'A reservation cannot be cancelled on or after check-in.', 'CANCELLATION_CLOSED');
  }
  reservation.status = 'cancelled';
  await reservation.save();
  response.json({ data: { reservation } });
});

const listAllReservations = asyncHandler(async (request, response) => {
  const filter = {};
  if (request.query.status && ['pending', 'approved', 'rejected', 'cancelled'].includes(request.query.status)) {
    filter.status = request.query.status;
  }
  const reservations = await Reservation.find(filter)
    .populate('guest', 'name email')
    .populate('room', 'roomNumber roomType imageUrl')
    .sort({ createdAt: -1 });
  response.json({ data: { reservations } });
});

const setReservationStatus = asyncHandler(async (request, response) => {
  const { status } = request.body;
  if (!['approved', 'rejected'].includes(status)) {
    throw new HttpError(400, 'Status must be approved or rejected.', 'INVALID_STATUS');
  }
  const reservation = await Reservation.findById(request.params.id);
  if (!reservation) throw new HttpError(404, 'Reservation not found.', 'RESERVATION_NOT_FOUND');
  if (reservation.status !== 'pending') {
    throw new HttpError(409, 'Only pending reservations can be decided.', 'RESERVATION_ALREADY_DECIDED');
  }
  if (status === 'approved') {
    if (reservation.checkIn <= new Date()) {
      throw new HttpError(409, 'A reservation cannot be approved on or after its check-in date.', 'CHECK_IN_PASSED');
    }
    const conflict = await Reservation.exists(overlapFilter(
      reservation.room,
      reservation.checkIn,
      reservation.checkOut,
      reservation.id
    ));
    if (conflict) throw new HttpError(409, 'Another reservation now overlaps these dates.', 'DATES_UNAVAILABLE');
  }
  reservation.status = status;
  await reservation.save();
  await reservation.populate([{ path: 'guest', select: 'name email' }, { path: 'room', select: 'roomNumber roomType' }]);
  response.json({ data: { reservation } });
});

module.exports = { createReservation, listMyReservations, cancelReservation, listAllReservations, setReservationStatus };
