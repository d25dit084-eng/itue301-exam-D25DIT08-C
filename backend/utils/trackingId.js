function generateTrackingId() {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SP${Date.now()}${rand}`;
}

module.exports = { generateTrackingId };
