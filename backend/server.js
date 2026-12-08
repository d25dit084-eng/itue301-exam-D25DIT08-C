require('dotenv').config();
const connectDB = require('./config/db');
require('./listeners/notificationListener'); // register listener once at startup
const app = require('./app');

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => app.listen(PORT, () => console.log(`[SERVER] SwiftParcel API running on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('[SERVER] Failed to start:', err.message);
    process.exit(1);
  });
