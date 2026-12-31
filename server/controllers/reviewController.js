const Review = require('../models/Review');

// GET /api/reviews/:placeId — Ek place ke saare reviews + user ka name
const getReviewsByPlace = async (req, res) => {
  try {
    const reviews = await Review.find({ place: req.params.placeId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/reviews — Naya review add karo (protected)
const createReview = async (req, res) => {
  try {
    const { place, rating, comment } = req.body;
    const review = await Review.create({
      place,
      user: req.user.id,
      rating,
      comment,
    });
    res.status(201).json(review);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = { getReviewsByPlace, createReview };