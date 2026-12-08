const EventEmitter = require('events');

class ParcelEvents extends EventEmitter {}

// One shared instance for the whole process
module.exports = new ParcelEvents();
