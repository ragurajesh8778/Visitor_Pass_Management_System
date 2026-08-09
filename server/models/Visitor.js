const mongoose = require('mongoose');

const visitorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Visitor name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    company: {
      type: String,
      trim: true,
    },
    idType: {
      type: String,
      required: [true, 'ID Type is required'],
      enum: ['Aadhaar', 'PAN Card', 'Driving License', 'Passport', 'Voter ID', 'Other'],
    },
    idNumber: {
      type: String,
      required: [true, 'ID Number is required'],
      trim: true,
    },
    photo: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Visitor', visitorSchema);
