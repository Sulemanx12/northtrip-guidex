const express = require('express');
const router = express.Router();
const {
  getPlaces,
  getPlaceById,
  createPlace,
  addPriceReport,
  deletePlace,
} = require('../controllers/placeController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getPlaces);
router.get('/:id', getPlaceById);
router.post('/', protect, createPlace);
router.post('/:id/reports', protect, addPriceReport);
router.delete('/:id', protect, deletePlace);

module.exports = router;