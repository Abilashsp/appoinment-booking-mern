const express = require('express');
const router = express.Router();
const Joi = require('joi');

const Appointment = require('../models/Appointment');
const User = require('../models/User');
const { auth, permit } = require('../middleware/auth');

const createSchema = Joi.object({ businessId: Joi.string().required(), start: Joi.date().required(), end: Joi.date().required(), notes: Joi.string().allow('', null) });

// Customers create appointment within upcoming week
router.post('/', auth, permit('customer'), async (req, res) => {
  const { error, value } = createSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.message });
  const { businessId, start, end, notes } = value;
  try {
    const business = await User.findById(businessId);
    if (!business || business.role !== 'business') return res.status(404).json({ message: 'Business not found' });

    const now = new Date();
    const oneWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const s = new Date(start);
    const e = new Date(end);
    if (isNaN(s.getTime()) || isNaN(e.getTime())) return res.status(400).json({ message: 'Invalid start or end date' });
    if (e <= s) return res.status(400).json({ message: 'End must be after start' });
    if (s < now || s > oneWeek) return res.status(400).json({ message: 'Start must be within the upcoming week' });
    if (e < now || e > oneWeek) return res.status(400).json({ message: 'End must be within the upcoming week' });

    // prevent overlapping appointments for the business
    const overlapBusiness = await Appointment.findOne({
      business: businessId,
      status: { $ne: 'cancelled' },
      start: { $lt: e },
      end: { $gt: s }
    });
    if (overlapBusiness) return res.status(409).json({ message: 'Business already has an appointment during this time' });

    // prevent overlapping appointments for the same customer
    const overlapCustomer = await Appointment.findOne({
      customer: req.user._id,
      status: { $ne: 'cancelled' },
      start: { $lt: e },
      end: { $gt: s }
    });
    if (overlapCustomer) return res.status(409).json({ message: 'You already have an appointment during this time' });

    const appt = await Appointment.create({ customer: req.user._id, business: businessId, start: s.toISOString(), end: e.toISOString(), notes });
    res.status(201).json(appt);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Customers edit/cancel their appointment within week window
router.put('/:id', auth, permit('customer'), async (req, res) => {
  const { id } = req.params;
  try {
    const appt = await Appointment.findById(id);
    if (!appt) return res.status(404).json({ message: 'Not found' });
    if (appt.customer.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Forbidden' });

    // allow updating start/end/notes only and only if start within upcoming week and appointment not started
    const { start, end, notes } = req.body;
    const now = new Date();
    if (appt.start <= now) return res.status(400).json({ message: 'Cannot modify an appointment that has already started' });

    const newStart = start ? new Date(start) : appt.start;
    const newEnd = end ? new Date(end) : appt.end;
    if (isNaN(newStart.getTime()) || isNaN(newEnd.getTime())) return res.status(400).json({ message: 'Invalid start or end date' });
    if (newEnd <= newStart) return res.status(400).json({ message: 'End must be after start' });
    const oneWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    if (newStart < now || newStart > oneWeek) return res.status(400).json({ message: 'Start must be within the upcoming week' });
    if (newEnd < now || newEnd > oneWeek) return res.status(400).json({ message: 'End must be within the upcoming week' });

    // overlap checks (business)
    const overlapBusiness = await Appointment.findOne({
      _id: { $ne: appt._id },
      business: appt.business,
      status: { $ne: 'cancelled' },
      start: { $lt: newEnd },
      end: { $gt: newStart }
    });
    if (overlapBusiness) return res.status(409).json({ message: 'Business already has an appointment during this new time' });

    // overlap checks (customer)
    const overlapCustomer = await Appointment.findOne({
      _id: { $ne: appt._id },
      customer: appt.customer,
      status: { $ne: 'cancelled' },
      start: { $lt: newEnd },
      end: { $gt: newStart }
    });
    if (overlapCustomer) return res.status(409).json({ message: 'You already have an appointment during this new time' });

    appt.start = newStart.toISOString();
    appt.end = newEnd.toISOString();
    if (notes !== undefined) appt.notes = notes;
    await appt.save();
    res.json(appt);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Customers cancel
router.delete('/:id', auth, permit('customer'), async (req, res) => {
  const { id } = req.params;
  try {
    const appt = await Appointment.findById(id);
    if (!appt) return res.status(404).json({ message: 'Not found' });
    if (appt.customer.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Forbidden' });
    const now = new Date();
    // don't allow customer to cancel an appointment that already started
    if (new Date(appt.start) <= now) return res.status(400).json({ message: 'Cannot cancel an appointment that has already started' });
    if (appt.status === 'cancelled') return res.status(400).json({ message: 'Appointment already cancelled' });
    appt.status = 'cancelled';
    await appt.save();
    res.json(appt);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Businesses view appointments for upcoming week and change status
router.get('/', auth, permit('business'), async (req, res) => {
  try {
    const now = new Date();
    const oneWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const appts = await Appointment.find({ business: req.user._id, start: { $gte: now, $lte: oneWeek } }).populate('customer', 'name email');
    res.json(appts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Customers: list their upcoming week appointments
router.get('/my', auth, permit('customer'), async (req, res) => {
  try {
    const now = new Date();
    const oneWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const appts = await Appointment.find({ customer: req.user._id, start: { $gte: now, $lte: oneWeek } }).populate('business', 'name email');
    res.json(appts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Public: list businesses (id, name, email) so frontend can present meaningful options
router.get('/businesses/list', async (req, res) => {
  try {
    const businesses = await User.find({ role: 'business' }).select('_id name email');
    res.json(businesses.map(b => ({ id: b._id, name: b.name, email: b.email })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.patch('/:id/status', auth, permit('business'), async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!['pending','confirmed','paid','cancelled'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
  try {
    const appt = await Appointment.findById(id);
    if (!appt) return res.status(404).json({ message: 'Not found' });
    if (appt.business.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Forbidden' });
    // Do not allow transitions from cancelled
    if (appt.status === 'cancelled') return res.status(400).json({ message: 'Cannot modify a cancelled appointment' });

    // Define allowed transitions for business
    const current = appt.status;
    const target = status;
    const now = new Date();

    const allowed = () => {
      if (current === 'pending') {
        // business can confirm or cancel
        return target === 'confirmed' || target === 'cancelled';
      }
      if (current === 'confirmed') {
        // business can mark paid or cancel
        return target === 'paid' || target === 'cancelled';
      }
      if (current === 'paid') {
        // paid appointments should not move back to confirmed or pending; allow cancelling (rare)
        return target === 'cancelled';
      }
      return false;
    };

    if (!allowed()) return res.status(400).json({ message: `Invalid status transition from ${current} to ${target}` });

    // Optionally prevent confirming/marking paid after start? allow confirming before or after; keep simple
    appt.status = target;
    appt.updatedAt = new Date();
    await appt.save();
    res.json(appt);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
