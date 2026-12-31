const Place = require('../models/Place');
const PriceReport = require('../models/PriceReport');
const { calculateMedian } = require('../utils/median');

// GET /api/places?destination=&type=&season=&maxPrice=
const getPlaces = async (req, res) => {
  try {
    const { destination, type, season, maxPrice } = req.query;
    const filter = {};

    if (destination && destination !== 'All') filter.destination = destination;
    if (type && type !== 'All') filter.type = type.toLowerCase();
    if (season && season !== 'All') filter.season = season;
    if (maxPrice) filter.medianPricePkr = { $lte: Number(maxPrice) };

    const places = await Place.find(filter).sort({ createdAt: -1 });
    res.json(places);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/places/:id (place + all dated price reports)
const getPlaceById = async (req, res) => {
  try {
    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ message: 'Place not found' });

    const reports = await PriceReport.find({ place: place._id })
      .populate('user', 'name')
      .sort({ reportedAt: -1 });

    res.json({ place, reports });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/places (protected)
const createPlace = async (req, res) => {
  try {
    const { name, destination, type, season, description, imageUrl, mapsUrl, initialPricePkr } = req.body;
    const price = Number(initialPricePkr || 0);
    if (price < 0) return res.status(400).json({ message: 'Price cannot be negative' });

    const place = await Place.create({
      name,
      destination,
      type,
      season,
      description,
      imageUrl,
      mapsUrl,
      medianPricePkr: price,
      reportCount: price > 0 ? 1 : 0,
      createdBy: req.user.id,
    });

    if (price > 0) {
      await PriceReport.create({
        place: place._id,
        user: req.user.id,
        pricePkr: price,
        season: place.season,
        note: 'Initial verified report',
      });
    }

    res.status(201).json(place);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// POST /api/places/:id/reports (protected — live median update)
const addPriceReport = async (req, res) => {
  try {
    const { pricePkr, season, note } = req.body;
    const numericPrice = Number(pricePkr);

    if (!numericPrice || numericPrice <= 0) {
      return res.status(400).json({ message: 'Enter a valid positive PKR amount' });
    }

    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ message: 'Place not found' });

    const report = await PriceReport.create({
      place: place._id,
      user: req.user.id,
      pricePkr: numericPrice,
      season: season || place.season,
      note: note || '',
    });

    // Outlier-proof median recalculation
    const allReports = await PriceReport.find({ place: place._id }).select('pricePkr');
    const prices = allReports.map((r) => r.pricePkr);

    place.medianPricePkr = calculateMedian(prices);
    place.reportCount = allReports.length;
    await place.save();

    res.status(201).json({ report, place });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE /api/places/:id (owner or admin)
const deletePlace = async (req, res) => {
  try {
    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ message: 'Place not found' });

    const isOwner = place.createdBy && place.createdBy.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not allowed to delete this place' });
    }

    await PriceReport.deleteMany({ place: place._id });
    await place.deleteOne();
    res.json({ message: 'Place and its reports deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getPlaces, getPlaceById, createPlace, addPriceReport, deletePlace };