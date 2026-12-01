const express = require('express');
const { listRooms, getRoom, createRoom, updateRoom, deleteRoom } = require('../controllers/roomController');
const { authenticate, requireRole } = require('../middleware/authenticate');
const uploadImage = require('../middleware/uploadImage');

const router = express.Router();

router.get('/', listRooms);
router.get('/:id', getRoom);
router.post('/', authenticate, requireRole('admin'), uploadImage, createRoom);
router.patch('/:id', authenticate, requireRole('admin'), uploadImage, updateRoom);
router.delete('/:id', authenticate, requireRole('admin'), deleteRoom);

module.exports = router;
