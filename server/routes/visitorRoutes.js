const express = require('express');
const router = express.Router();
const {
  getVisitors,
  createVisitor,
  getVisitorById,
} = require('../controllers/visitorController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/').get(getVisitors).post(createVisitor);
router.route('/:id').get(getVisitorById);

module.exports = router;
