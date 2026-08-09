const express = require('express');
const router = express.Router();
const {
  getVisits,
  createVisit,
  getVisitById,
  approveVisit,
  rejectVisit,
  checkInVisit,
  checkOutVisit,
  cancelVisit,
} = require('../controllers/visitController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.use(protect);

router.route('/').get(getVisits).post(createVisit);
router.route('/:id').get(getVisitById);

router.patch('/:id/approve', authorizeRoles('employee', 'admin'), approveVisit);
router.patch('/:id/reject', authorizeRoles('employee', 'admin'), rejectVisit);
router.patch('/:id/check-in', authorizeRoles('receptionist', 'admin'), checkInVisit);
router.patch('/:id/check-out', authorizeRoles('receptionist', 'admin'), checkOutVisit);
router.patch('/:id/cancel', cancelVisit);

module.exports = router;
