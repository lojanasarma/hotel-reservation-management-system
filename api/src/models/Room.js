const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    roomNumber: { type: String, required: true, trim: true, maxlength: 20, unique: true },
    roomType: {
      type: String,
      required: true,
      enum: ['Single', 'Double', 'Twin', 'Family', 'Suite'],
    },
    pricePerNight: { type: Number, required: true, min: 0 },
    capacity: { type: Number, required: true, min: 1, max: 12 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    amenities: { type: [String], default: [] },
    imageUrl: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

roomSchema.index({ roomType: 1, isActive: 1, pricePerNight: 1 });

module.exports = mongoose.model('Room', roomSchema);
