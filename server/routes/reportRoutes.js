const express = require('express');
const router = express.Router();
const { getSummaryStats, getVisitorReports } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.use(protect);

router.get('/summary', getSummaryStats);
router.get('/visitors', authorizeRoles('admin'), getVisitorReports);

module.exports = router;
