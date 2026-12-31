const Place = require('../models/Place');

// GET /api/places — Sab places (search/region filter optional)
const getPlaces = async (req, res) => {
  try {
    const { region, category } = req.query;
    const filter = {};
    if (region) filter.region = new RegExp(region, 'i');
    if (category) filter.category = category;

    const places = await Place.find(filter).sort({ createdAt: -1 });
    res.json(places);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/places/:id — Ek single place ki detail
const getPlaceById = async (req, res) => {
  try {
    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ message: 'Place not found' });
    res.json(place);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/places — Nayi place add karo (protected)
const createPlace = async (req, res) => {
  try {
    const place = await Place.create({
      ...req.body,
      createdBy: req.user.id,
    });
    res.status(201).json(place);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE /api/places/:id — Place delete karo (protected)
const deletePlace = async (req, res) => {
  try {
    const place = await Place.findByIdAndDelete(req.params.id);
    if (!place) return res.status(404).json({ message: 'Place not found' });
    res.json({ message: 'Place deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getPlaces, getPlaceById, createPlace, deletePlace };