const Activity = require('../models/Activity');

// @desc    Get all activity history (Admin level audit trail)
// @route   GET /api/activities
// @access  Private/Admin
const getActivities = async (req, res, next) => {
  try {
    const { action, search } = req.query;
    const query = {};

    if (action) {
      query.action = action;
    }

    const activities = await Activity.find(query)
      .populate({
        path: 'visit',
        populate: [
          { path: 'visitor', select: 'name phone company' },
          { path: 'employee', select: 'name department' },
        ],
      })
      .populate('performedBy', 'name role email')
      .sort({ dateTime: -1 });

    let filteredActivities = activities;

    if (search) {
      const term = search.toLowerCase();
      filteredActivities = activities.filter((act) => {
        const visitorName = act.visit?.visitor?.name?.toLowerCase() || '';
        const employeeName = act.visit?.employee?.name?.toLowerCase() || '';
        const performedByName = act.performedBy?.name?.toLowerCase() || '';
        const actionName = act.action?.toLowerCase() || '';
        const remarks = act.remarks?.toLowerCase() || '';

        return (
          visitorName.includes(term) ||
          employeeName.includes(term) ||
          performedByName.includes(term) ||
          actionName.includes(term) ||
          remarks.includes(term)
        );
      });
    }

    res.json({
      success: true,
      count: filteredActivities.length,
      activities: filteredActivities,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get activity logs for a specific visit ID
// @route   GET /api/activities/:visitId
// @access  Private
const getActivitiesByVisitId = async (req, res, next) => {
  try {
    const activities = await Activity.find({ visit: req.params.visitId })
      .populate('performedBy', 'name role email')
      .sort({ dateTime: 1 });

    res.json({
      success: true,
      count: activities.length,
      activities,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getActivities,
  getActivitiesByVisitId,
};
