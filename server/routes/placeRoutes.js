const express = require('express');
const router = express.Router();
const { getPlaces, getPlaceById, createPlace, deletePlace } = require('../controllers/placeController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getPlaces);
router.get('/:id', getPlaceById);
router.post('/', protect, createPlace);
router.delete('/:id', protect, deletePlace);

module.exports = router;