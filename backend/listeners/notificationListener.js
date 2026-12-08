const parcelEvents = require('../events/parcelEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Simulates sending an SMS (takes 2 seconds). Never throws.
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} -> ${email} | ${trackingId} to ${destinationCity}`);
    await delay(2000);
    console.log(`[NOTIFY] done  ${new Date().toISOString()} -> SMS sent for ${trackingId}`);
  } catch (err) {
    console.error('[NOTIFY] failed:', err.message);
  }
});
