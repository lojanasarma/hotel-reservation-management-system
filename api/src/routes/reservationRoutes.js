const express = require('express');
const {
  createReservation,
  listMyReservations,
  cancelReservation,
  listAllReservations,
  setReservationStatus,
} = require('../controllers/reservationController');
const { authenticate, requireRole } = require('../middleware/authenticate');

const router = express.Router();

router.use(authenticate);
router.get('/mine', requireRole('guest'), listMyReservations);
router.post('/', requireRole('guest'), createReservation);
router.patch('/:id/cancel', requireRole('guest'), cancelReservation);
router.get('/admin/all', requireRole('admin'), listAllReservations);
router.patch('/admin/:id/status', requireRole('admin'), setReservationStatus);

module.exports = router;
