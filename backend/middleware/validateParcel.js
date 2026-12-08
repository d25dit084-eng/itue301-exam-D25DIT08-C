const SERVICE_TYPES = ['standard', 'express'];

// Validates POST /parcels body before any database call
function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};
  const errors = [];

  if (!originHubId || typeof originHubId !== 'string') errors.push('originHubId is required');
  if (typeof destinationCity !== 'string' || !destinationCity.trim()) errors.push('destinationCity must be a non-empty string');
  if (weightKg === '' || weightKg === null || weightKg === undefined || typeof weightKg === 'boolean' || Number.isNaN(Number(weightKg))) {
    errors.push('weightKg must be a number');
  }
  if (serviceType !== undefined && !SERVICE_TYPES.includes(serviceType)) {
    errors.push(`serviceType must be one of: ${SERVICE_TYPES.join(', ')}`);
  }

  if (errors.length) {
    return res.status(400).json({ success: false, message: errors.join('; '), errors });
  }
  next();
}

module.exports = validateParcel;
