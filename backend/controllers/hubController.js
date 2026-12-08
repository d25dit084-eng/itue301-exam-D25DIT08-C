const Hub = require('../models/Hub');
const cache = require('../utils/cache');

// GET /hubs - cached 60s under a single key; X-Cache: HIT | MISS
exports.listHubs = async (req, res) => {
  const cached = cache.get(cache.HUBS_KEY);
  if (cached) {
    res.set('X-Cache', 'HIT');
    return res.json({ success: true, hubs: cached });
  }
  const hubs = await Hub.find().sort({ city: 1 }).lean();
  cache.set(cache.HUBS_KEY, hubs, 60);
  res.set('X-Cache', 'MISS');
  res.json({ success: true, hubs });
};

// PATCH /hubs/:id - toggle isOperational, then invalidate cache
exports.toggleHub = async (req, res) => {
  const hub = await Hub.findById(req.params.id);
  if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });
  hub.isOperational = !hub.isOperational;
  await hub.save();
  cache.del(cache.HUBS_KEY);
  res.json({ success: true, hub });
};
