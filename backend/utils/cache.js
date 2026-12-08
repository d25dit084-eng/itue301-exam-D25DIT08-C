const NodeCache = require('node-cache');

// Single shared in-memory cache. Default TTL 60 seconds.
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

module.exports = cache;
module.exports.HUBS_KEY = 'hubs:all';
