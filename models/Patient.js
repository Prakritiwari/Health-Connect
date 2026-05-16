const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  healthId: String,
  aadhaar: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  dob: { type: Date, required: true },
  gender: { type: String, enum: ["male", "female", "other"], required: true },
  role: { type: String, default: "patient" }
});

module.exports = mongoose.model("Patient", patientSchema);
