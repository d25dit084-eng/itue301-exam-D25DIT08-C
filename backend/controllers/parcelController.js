const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const Parcel = require('../models/Parcel');
const parcelEvents = require('../events/parcelEvents');
const { calculateCharge } = require('../utils/charge');
const { generateTrackingId } = require('../utils/trackingId');

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

// POST /parcels
exports.createParcel = async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;

  const hub = await Hub.findById(originHubId); // CastError -> 400 via error handler
  if (!hub || !hub.isOperational) {
    return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });
  }

  // charge is computed on the server; any client-sent charge is ignored
  const parcel = await Parcel.create({
    trackingId: generateTrackingId(),
    customerId: req.user.id,
    originHubId: hub._id,
    destinationCity,
    weightKg: Number(weightKg),
    serviceType,
    charge: calculateCharge(weightKg, serviceType),
  });

  const customer = await Customer.findById(req.user.id).select('email');
  // fire-and-forget: the response does not wait for the notification
  parcelEvents.emit('parcel-booked', {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    email: customer ? customer.email : 'unknown',
  });

  res.status(201).json({ success: true, parcel });
};

// GET /parcels/my
exports.myParcels = async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city');
  res.json({ success: true, parcels });
};

// GET /parcels (agent) - all parcels for the agent panel
exports.allParcels = async (req, res) => {
  const parcels = await Parcel.find().sort({ createdAt: -1 }).populate('originHubId', 'name city').populate('customerId', 'name email');
  res.json({ success: true, parcels });
};

// PATCH /parcels/:id/cancel - owner only, only while booked
exports.cancelParcel = async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
  if (String(parcel.customerId) !== String(req.user.id)) {
    return res.status(403).json({ success: false, message: 'You can only cancel your own parcels' });
  }
  if (parcel.status !== 'booked') {
    return res.status(400).json({ success: false, message: `Cannot cancel a parcel that is ${parcel.status}` });
  }
  parcel.status = 'cancelled';
  await parcel.save();
  await parcel.populate('originHubId', 'name city');
  res.json({ success: true, parcel });
};

// PATCH /parcels/:id/status - forward-only, one step at a time
exports.updateStatus = async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });

  const current = FLOW.indexOf(parcel.status);
  if (current === -1) {
    return res.status(400).json({ success: false, message: `A ${parcel.status} parcel cannot be updated` });
  }
  if (current === FLOW.length - 1) {
    return res.status(400).json({ success: false, message: 'Parcel is already delivered' });
  }
  const next = FLOW[current + 1];
  const requested = req.body && req.body.status;
  if (requested !== undefined && FLOW.indexOf(requested) !== current + 1) {
    return res.status(400).json({
      success: false,
      message: `Invalid status move: ${parcel.status} -> ${requested}. Next allowed status is ${next}`,
    });
  }
  parcel.status = next;
  await parcel.save();
  await parcel.populate('originHubId', 'name city');
  res.json({ success: true, parcel });
};
