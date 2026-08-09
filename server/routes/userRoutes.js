const express = require('express');
const router = express.Router();
const {
  getUsers,
  createUser,
  getUserById,
  updateUser,
  toggleUserStatus,
  deleteUser,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.use(protect);

router
  .route('/')
  .get(getUsers)
  .post(authorizeRoles('admin'), createUser);

router
  .route('/:id')
  .get(getUserById)
  .put(authorizeRoles('admin'), updateUser)
  .delete(authorizeRoles('admin'), deleteUser);

router.patch('/:id/status', authorizeRoles('admin'), toggleUserStatus);

module.exports = router;
