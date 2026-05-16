const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  licenseNumber: { type: String, required: true, unique: true },
  specialization: { type: String, required: true },
  hospital: { type: String, required: true },
  phone: { type: String, required: true },
  role: { type: String, default: "doctor" },
  approved: { type: Boolean, default: false } // admin approval before first login
});

module.exports = mongoose.model("Doctor", doctorSchema);
