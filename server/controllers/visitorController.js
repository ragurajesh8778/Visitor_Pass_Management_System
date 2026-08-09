const Visitor = require('../models/Visitor');

// @desc    Get all visitors
// @route   GET /api/visitors
// @access  Private
const getVisitors = async (req, res, next) => {
  try {
    const { search } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { idNumber: { $regex: search, $options: 'i' } },
      ];
    }

    const visitors = await Visitor.find(query).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: visitors.length,
      visitors,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create or return existing visitor
// @route   POST /api/visitors
// @access  Private
const createVisitor = async (req, res, next) => {
  try {
    const { name, phone, email, company, idType, idNumber, photo } = req.body;

    if (!name || !phone || !idType || !idNumber) {
      return res.status(400).json({ success: false, message: 'Please provide name, phone, idType, and idNumber' });
    }

    // Check if visitor already exists by phone or idNumber
    let visitor = await Visitor.findOne({
      $or: [{ phone: phone.trim() }, { idNumber: idNumber.trim() }],
    });

    if (visitor) {
      // Update details if provided
      visitor.name = name;
      visitor.email = email || visitor.email;
      visitor.company = company || visitor.company;
      visitor.idType = idType || visitor.idType;
      visitor.idNumber = idNumber || visitor.idNumber;
      if (photo) visitor.photo = photo;
      await visitor.save();
    } else {
      visitor = await Visitor.create({
        name,
        phone,
        email,
        company,
        idType,
        idNumber,
        photo,
      });
    }

    res.status(201).json({
      success: true,
      visitor,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single visitor by ID
// @route   GET /api/visitors/:id
// @access  Private
const getVisitorById = async (req, res, next) => {
  try {
    const visitor = await Visitor.findById(req.params.id);
    if (!visitor) {
      return res.status(404).json({ success: false, message: 'Visitor not found' });
    }
    res.json({ success: true, visitor });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getVisitors,
  createVisitor,
  getVisitorById,
};
