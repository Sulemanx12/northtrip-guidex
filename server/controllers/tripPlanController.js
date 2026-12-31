const TripPlan = require('../models/TripPlan');

// GET /api/trips — Logged-in user ke apne trips
const getMyTrips = async (req, res) => {
  try {
    const trips = await TripPlan.find({ user: req.user.id })
      .populate('places', 'name region')
      .sort({ createdAt: -1 });
    res.json(trips);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/trips — Naya trip plan banao
const createTrip = async (req, res) => {
  try {
    const { title, places, days, estimatedBudget, notes } = req.body;
    const trip = await TripPlan.create({
      user: req.user.id,
      title,
      places,
      days,
      estimatedBudget,
      notes,
    });
    res.status(201).json(trip);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE /api/trips/:id — Apna trip delete karo
const deleteTrip = async (req, res) => {
  try {
    const trip = await TripPlan.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    res.json({ message: 'Trip deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getMyTrips, createTrip, deleteTrip };