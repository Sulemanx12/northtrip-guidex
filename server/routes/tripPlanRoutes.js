const express = require('express');
const router = express.Router();
const { getMyTrips, createTrip, deleteTrip } = require('../controllers/tripPlanController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getMyTrips);
router.post('/', protect, createTrip);
router.delete('/:id', protect, deleteTrip);

module.exports = router;