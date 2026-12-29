const mongoose = require('mongoose');

const placeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    region: { type: String, required: true, trim: true }, // e.g., Hunza, Skardu, Swat
    category: {
      type: String,
      enum: ['Valley', 'Lake', 'Mountain', 'Historical', 'Waterfall'],
      required: true,
    },
    description: { type: String, required: true },
    bestTimeToVisit: { type: String, default: 'May - September' },
    imageUrl: { type: String, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Place', placeSchema);