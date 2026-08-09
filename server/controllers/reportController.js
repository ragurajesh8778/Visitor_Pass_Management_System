const Visit = require('../models/Visit');
const User = require('../models/User');
const Visitor = require('../models/Visitor');
const { getTodayDateString } = require('../services/visitService');

// Helper to get start and end dates for filters
const getDateRange = (filterType, customStart, customEnd) => {
  const todayStr = getTodayDateString();
  const today = new Date(todayStr);

  if (filterType === 'today') {
    return { startDate: todayStr, endDate: todayStr };
  }

  if (filterType === 'this_week') {
    const dayOfWeek = today.getDay(); // 0 is Sunday
    const firstDay = new Date(today);
    firstDay.setDate(today.getDate() - dayOfWeek);
    
    const lastDay = new Date(firstDay);
    lastDay.setDate(firstDay.getDate() + 6);

    const format = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { startDate: format(firstDay), endDate: format(lastDay) };
  }

  if (filterType === 'custom' && customStart && customEnd) {
    return { startDate: customStart, endDate: customEnd };
  }

  return { startDate: null, endDate: null };
};

// @desc    Get Visitor Summary Statistics for Dashboards and Reports
// @route   GET /api/reports/summary
// @access  Private
const getSummaryStats = async (req, res, next) => {
  try {
    const todayStr = getTodayDateString();
    const role = req.user.role;
    const userId = req.user.id;

    let baseQuery = {};
    if (role === 'employee') {
      baseQuery.employee = userId;
    }

    // Today's total visitors
    const todaysVisitors = await Visit.countDocuments({
      ...baseQuery,
      visitDate: todayStr,
      status: { $ne: 'Cancelled' },
    });

    // Currently inside
    const currentlyInside = await Visit.countDocuments({
      ...baseQuery,
      status: 'Checked-In',
    });

    // Pending Requests
    const pendingRequests = await Visit.countDocuments({
      ...baseQuery,
      status: 'Pending',
    });

    // Scheduled Visitors for Today/Future
    const scheduledVisitors = await Visit.countDocuments({
      ...baseQuery,
      visitDate: { $gte: todayStr },
      status: 'Approved',
    });

    // Overall status metrics
    const totalEmployees = await User.countDocuments({ role: 'employee', isActive: true });
    const totalApproved = await Visit.countDocuments({ ...baseQuery, status: 'Approved' });
    const totalRejected = await Visit.countDocuments({ ...baseQuery, status: 'Rejected' });
    const totalCheckedIn = await Visit.countDocuments({ ...baseQuery, status: 'Checked-In' });
    const totalCheckedOut = await Visit.countDocuments({ ...baseQuery, status: 'Checked-Out' });
    const totalCancelled = await Visit.countDocuments({ ...baseQuery, status: 'Cancelled' });

    res.json({
      success: true,
      summary: {
        totalEmployees,
        todaysVisitors,
        currentlyInside,
        pendingRequests,
        scheduledVisitors,
        totalApproved,
        totalRejected,
        totalCheckedIn,
        totalCheckedOut,
        totalCancelled,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Detailed Visitor Report
// @route   GET /api/reports/visitors
// @access  Private/Admin
const getVisitorReports = async (req, res, next) => {
  try {
    const { range = 'today', startDate: customStart, endDate: customEnd } = req.query;

    const { startDate, endDate } = getDateRange(range, customStart, customEnd);

    const query = {};
    if (startDate && endDate) {
      query.visitDate = { $gte: startDate, $lte: endDate };
    }

    const visits = await Visit.find(query)
      .populate('visitor')
      .populate('employee', 'name department employeeId')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    // Aggregate statistics
    const stats = {
      total: visits.length,
      pending: visits.filter((v) => v.status === 'Pending').length,
      approved: visits.filter((v) => v.status === 'Approved').length,
      rejected: visits.filter((v) => v.status === 'Rejected').length,
      checkedIn: visits.filter((v) => v.status === 'Checked-In').length,
      checkedOut: visits.filter((v) => v.status === 'Checked-Out').length,
      cancelled: visits.filter((v) => v.status === 'Cancelled').length,
    };

    res.json({
      success: true,
      range,
      startDate,
      endDate,
      stats,
      visits,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSummaryStats,
  getVisitorReports,
};
