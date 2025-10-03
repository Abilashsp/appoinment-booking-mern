const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    business: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    start: { type: Date, required: true },
    end: { type: Date, required: true },
    status: { type: String, enum: ['pending', 'confirmed', 'paid', 'cancelled'], default: 'pending' },
    notes: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Appointment', AppointmentSchema);
