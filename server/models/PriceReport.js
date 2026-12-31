const mongoose = require('mongoose');

const priceReportSchema = new mongoose.Schema(
  {
    place: { type: mongoose.Schema.Types.ObjectId, ref: 'Place', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    pricePkr: { type: Number, required: true, min: 1 },
    season: {
      type: String,
      enum: ['Winter Snow', 'Summer Peak', 'Off-Season'],
      required: true,
    },
    note: { type: String, trim: true, default: '' },
    reportedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PriceReport', priceReportSchema);