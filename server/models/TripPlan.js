const mongoose = require('mongoose');

const tripPlanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true }, // e.g., "Hunza 5-Day Trip"
    places: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Place' }],
    days: { type: Number, required: true, min: 1 },
    estimatedBudget: { type: Number, default: 0 },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('TripPlan', tripPlanSchema);