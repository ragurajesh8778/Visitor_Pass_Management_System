const express = require('express');
const router = express.Router();
const { getActivities, getActivitiesByVisitId } = require('../controllers/activityController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.use(protect);

router.get('/', authorizeRoles('admin'), getActivities);
router.get('/:visitId', getActivitiesByVisitId);

module.exports = router;
