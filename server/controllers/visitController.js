const Visit = require('../models/Visit');
const Visitor = require('../models/Visitor');
const visitService = require('../services/visitService');

// @desc    Get all visits with filters, search & pagination
// @route   GET /api/visits
// @access  Private
const getVisits = async (req, res, next) => {
  try {
    const {
      status,
      employeeId,
      visitorId,
      visitDate,
      startDate,
      endDate,
      search,
      excludeCancelled,
    } = req.query;

    const query = {};

    // Rule 10: Option to exclude cancelled visits from active lists
    if (excludeCancelled === 'true') {
      query.status = { $ne: 'Cancelled' };
    } else if (status) {
      query.status = status;
    }

    if (employeeId) {
      query.employee = employeeId;
    }

    if (visitorId) {
      query.visitor = visitorId;
    }

    if (visitDate) {
      query.visitDate = visitDate;
    } else if (startDate && endDate) {
      query.visitDate = { $gte: startDate, $lte: endDate };
    }

    // Role specific filtering
    if (req.user.role === 'employee') {
      // Employees default to seeing requests assigned to them
      if (!employeeId) {
        query.employee = req.user.id;
      }
    }

    let visitsQuery = Visit.find(query)
      .populate('visitor')
      .populate('employee', 'name email department employeeId phone')
      .populate('createdBy', 'name role')
      .populate('approvedBy', 'name')
      .populate('rejectedBy', 'name')
      .sort({ createdAt: -1 });

    const visits = await visitsQuery;

    // Filter by search string across populated fields (visitor name, company, employee name)
    let filteredVisits = visits;
    if (search) {
      const term = search.toLowerCase();
      filteredVisits = visits.filter((v) => {
        const vName = v.visitor?.name?.toLowerCase() || '';
        const vCompany = v.visitor?.company?.toLowerCase() || '';
        const eName = v.employee?.name?.toLowerCase() || '';
        const purpose = v.purpose?.toLowerCase() || '';
        return (
          vName.includes(term) ||
          vCompany.includes(term) ||
          eName.includes(term) ||
          purpose.includes(term)
        );
      });
    }

    res.json({
      success: true,
      count: filteredVisits.length,
      visits: filteredVisits,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new visit request
// @route   POST /api/visits
// @access  Private (Receptionist / Admin / Employee)
const createVisit = async (req, res, next) => {
  try {
    const { visitorId, visitorData, employeeId, visitDate, expectedArrivalTime, purpose } = req.body;

    let targetVisitorId = visitorId;

    // If visitor data passed directly, create/get visitor
    if (!targetVisitorId && visitorData) {
      let visitor = await Visitor.findOne({
        $or: [{ phone: visitorData.phone }, { idNumber: visitorData.idNumber }],
      });

      if (!visitor) {
        visitor = await Visitor.create(visitorData);
      }
      targetVisitorId = visitor._id;
    }

    if (!targetVisitorId) {
      return res.status(400).json({ success: false, message: 'Visitor information is required' });
    }

    const visit = await visitService.createVisit(
      {
        visitorId: targetVisitorId,
        employeeId,
        visitDate,
        expectedArrivalTime,
        purpose,
      },
      req.user.id
    );

    const populatedVisit = await Visit.findById(visit._id)
      .populate('visitor')
      .populate('employee', 'name email department');

    res.status(201).json({
      success: true,
      message: 'Visitor pass request created successfully',
      visit: populatedVisit,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get single visit details
// @route   GET /api/visits/:id
// @access  Private
const getVisitById = async (req, res, next) => {
  try {
    const visit = await Visit.findById(req.params.id)
      .populate('visitor')
      .populate('employee', 'name email department phone employeeId')
      .populate('createdBy', 'name role')
      .populate('approvedBy', 'name')
      .populate('rejectedBy', 'name');

    if (!visit) {
      return res.status(404).json({ success: false, message: 'Visit record not found' });
    }

    res.json({ success: true, visit });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve visit
// @route   PATCH /api/visits/:id/approve
// @access  Private (Employee / Admin)
const approveVisit = async (req, res, next) => {
  try {
    const { remarks } = req.body;
    const visit = await visitService.approveVisit(req.params.id, req.user.id, remarks);
    res.json({
      success: true,
      message: 'Visit request approved successfully',
      visit,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Reject visit
// @route   PATCH /api/visits/:id/reject
// @access  Private (Employee / Admin)
const rejectVisit = async (req, res, next) => {
  try {
    const { remarks } = req.body;
    const visit = await visitService.rejectVisit(req.params.id, req.user.id, remarks);
    res.json({
      success: true,
      message: 'Visit request rejected',
      visit,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Check-in visitor
// @route   PATCH /api/visits/:id/check-in
// @access  Private (Receptionist / Admin)
const checkInVisit = async (req, res, next) => {
  try {
    const { remarks } = req.body;
    const visit = await visitService.checkInVisit(req.params.id, req.user.id, remarks);
    res.json({
      success: true,
      message: 'Visitor checked in successfully',
      visit,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Check-out visitor
// @route   PATCH /api/visits/:id/check-out
// @access  Private (Receptionist / Admin)
const checkOutVisit = async (req, res, next) => {
  try {
    const { remarks } = req.body;
    const visit = await visitService.checkOutVisit(req.params.id, req.user.id, remarks);
    res.json({
      success: true,
      message: 'Visitor checked out successfully',
      visit,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Cancel visit
// @route   PATCH /api/visits/:id/cancel
// @access  Private
const cancelVisit = async (req, res, next) => {
  try {
    const { remarks } = req.body;
    const visit = await visitService.cancelVisit(req.params.id, req.user.id, remarks);
    res.json({
      success: true,
      message: 'Visit cancelled successfully',
      visit,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  getVisits,
  createVisit,
  getVisitById,
  approveVisit,
  rejectVisit,
  checkInVisit,
  checkOutVisit,
  cancelVisit,
};
