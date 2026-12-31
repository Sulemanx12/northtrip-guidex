const mongoose = require('mongoose');

const placeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    destination: {
      type: String,
      enum: ['Murree', 'Nathia Gali', 'Naran', 'Kaghan'],
      required: true,
    },
    type: {
      type: String,
      enum: ['stay', 'food'],
      required: true,
    },
    season: {
      type: String,
      enum: ['Winter Snow', 'Summer Peak', 'Off-Season'],
      default: 'Winter Snow',
    },
    description: { type: String, required: true },
    imageUrl: { type: String, default: '' },
    mapsUrl: { type: String, default: '' },
    medianPricePkr: { type: Number, default: 0, min: 0 },
    reportCount: { type: Number, default: 0, min: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Place', placeSchema);