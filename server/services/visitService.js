const Visit = require('../models/Visit');
const Visitor = require('../models/Visitor');
const Activity = require('../models/Activity');
const User = require('../models/User');

/**
 * Get current date string in YYYY-MM-DD format (local timezone)
 */
const getTodayDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Get current time string in HH:mm 24-hour format
 */
const getCurrentTimeString = () => {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
};

/**
 * Business Rule 1 & 2: Active visit and duplicate check
 */
const checkVisitorAvailability = async (visitorId, visitDate) => {
  // Rule 1: A visitor cannot have more than one active visit at the same time (Pending, Approved, Checked-In)
  const activeVisit = await Visit.findOne({
    visitor: visitorId,
    status: { $in: ['Pending', 'Approved', 'Checked-In'] },
  });

  if (activeVisit) {
    throw new Error('Visitor already has an active visit (Pending, Approved, or Checked-In).');
  }

  // Rule 2: Do not allow duplicate registration for the same visitor on the same date
  const sameDayVisit = await Visit.findOne({
    visitor: visitorId,
    visitDate: visitDate,
    status: { $nin: ['Cancelled', 'Rejected'] },
  });

  if (sameDayVisit) {
    throw new Error(`Visitor is already registered for visit date ${visitDate}.`);
  }
};

/**
 * Business Rule 3 & 4: Date and Time validation
 */
const validateDateTime = (visitDate, expectedArrivalTime) => {
  const today = getTodayDateString();

  // Rule 3: Visit date cannot be earlier than today's date
  if (visitDate < today) {
    throw new Error("Visit date cannot be earlier than today's date.");
  }

  // Rule 4: For today's registration, expected arrival time cannot be earlier than current time
  if (visitDate === today && expectedArrivalTime) {
    const currentTime = getCurrentTimeString();
    if (expectedArrivalTime < currentTime) {
      throw new Error(`Expected arrival time (${expectedArrivalTime}) cannot be earlier than current time (${currentTime}).`);
    }
  }
};

/**
 * Business Rule 5: Employee capacity guard
 */
const checkEmployeePendingLimit = async (employeeId) => {
  const pendingCount = await Visit.countDocuments({
    employee: employeeId,
    status: 'Pending',
  });

  if (pendingCount >= 3) {
    throw new Error('This employee already has 3 pending visitor requests.');
  }
};

/**
 * Record activity log for audit history
 */
const logActivity = async (visitId, action, userId, remarks = '') => {
  await Activity.create({
    visit: visitId,
    action,
    performedBy: userId,
    dateTime: new Date(),
    remarks,
  });
};

/**
 * Main Service Functions
 */

// Create Visit
const createVisit = async (visitData, userId) => {
  const { visitorId, employeeId, visitDate, expectedArrivalTime, purpose } = visitData;

  // Validate rules
  validateDateTime(visitDate, expectedArrivalTime);
  await checkVisitorAvailability(visitorId, visitDate);
  await checkEmployeePendingLimit(employeeId);

  const visit = await Visit.create({
    visitor: visitorId,
    employee: employeeId,
    visitDate,
    expectedArrivalTime,
    purpose,
    status: 'Pending',
    createdBy: userId,
  });

  await logActivity(visit._id, 'Created', userId, `Visit scheduled for ${visitDate} at ${expectedArrivalTime}`);

  return visit;
};

// Approve Visit
const approveVisit = async (visitId, userId, remarks = '') => {
  const visit = await Visit.findById(visitId);
  if (!visit) throw new Error('Visit record not found.');

  // Status transition protection: Only Pending can be Approved
  if (visit.status !== 'Pending') {
    throw new Error(`Cannot approve a visit with current status: ${visit.status}`);
  }

  visit.status = 'Approved';
  visit.approvedBy = userId;
  visit.approvedAt = new Date();
  if (remarks) visit.remarks = remarks;

  await visit.save();
  await logActivity(visit._id, 'Approved', userId, remarks || 'Visit request approved by employee');

  return visit;
};

// Reject Visit
const rejectVisit = async (visitId, userId, remarks = '') => {
  const visit = await Visit.findById(visitId);
  if (!visit) throw new Error('Visit record not found.');

  if (visit.status !== 'Pending') {
    throw new Error(`Cannot reject a visit with current status: ${visit.status}`);
  }

  visit.status = 'Rejected';
  visit.rejectedBy = userId;
  visit.rejectedAt = new Date();
  visit.remarks = remarks;

  await visit.save();
  await logActivity(visit._id, 'Rejected', userId, remarks || 'Visit request rejected');

  return visit;
};

// Check-In Visit (Rules 6, 7, 9)
const checkInVisit = async (visitId, userId, remarks = '') => {
  const visit = await Visit.findById(visitId);
  if (!visit) throw new Error('Visit record not found.');

  // Rule 6 & 9: Visitor can only be checked in after approval. Rejected/Pending requests cannot be checked in.
  if (visit.status === 'Rejected') {
    throw new Error('Rejected visits cannot be checked in.');
  }

  if (visit.status === 'Pending') {
    throw new Error('Visitor must be approved by employee before check-in.');
  }

  // Rule 7: A visitor who is already checked in cannot be checked in again.
  if (visit.status === 'Checked-In') {
    throw new Error('Visitor is already checked in.');
  }

  if (visit.status !== 'Approved') {
    throw new Error(`Cannot check-in visit with current status: ${visit.status}`);
  }

  visit.status = 'Checked-In';
  visit.checkInTime = new Date();
  if (remarks) visit.remarks = remarks;

  await visit.save();
  await logActivity(visit._id, 'Checked In', userId, remarks || 'Visitor checked in by receptionist');

  return visit;
};

// Check-Out Visit (Rule 8)
const checkOutVisit = async (visitId, userId, remarks = '') => {
  const visit = await Visit.findById(visitId);
  if (!visit) throw new Error('Visit record not found.');

  if (visit.status !== 'Checked-In') {
    throw new Error(`Cannot check-out a visit that is not currently Checked-In (Current status: ${visit.status}).`);
  }

  const checkOutTime = new Date();

  // Rule 8: Check-out time must be later than check-in time
  if (visit.checkInTime && checkOutTime <= new Date(visit.checkInTime)) {
    throw new Error('Check-out time must be later than check-in time.');
  }

  visit.status = 'Checked-Out';
  visit.checkOutTime = checkOutTime;
  if (remarks) visit.remarks = remarks;

  await visit.save();
  await logActivity(visit._id, 'Checked Out', userId, remarks || 'Visitor checked out by receptionist');

  return visit;
};

// Cancel Visit (Rule 10)
const cancelVisit = async (visitId, userId, remarks = '') => {
  const visit = await Visit.findById(visitId);
  if (!visit) throw new Error('Visit record not found.');

  if (['Checked-Out', 'Cancelled'].includes(visit.status)) {
    throw new Error(`Cannot cancel a visit with status: ${visit.status}`);
  }

  visit.status = 'Cancelled';
  visit.cancelledAt = new Date();
  if (remarks) visit.remarks = remarks;

  await visit.save();
  await logActivity(visit._id, 'Cancelled', userId, remarks || 'Visit cancelled');

  return visit;
};

module.exports = {
  getTodayDateString,
  getCurrentTimeString,
  createVisit,
  approveVisit,
  rejectVisit,
  checkInVisit,
  checkOutVisit,
  cancelVisit,
  logActivity,
};
