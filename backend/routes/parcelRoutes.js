const router = require('express').Router();
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const c = require('../controllers/parcelController');

router.post('/', authGuard, authorize('customer'), validateParcel, c.createParcel);
router.get('/my', authGuard, authorize('customer'), c.myParcels);
router.get('/', authGuard, authorize('agent'), c.allParcels);
router.patch('/:id/cancel', authGuard, authorize('customer'), c.cancelParcel);
router.patch('/:id/status', authGuard, authorize('agent'), c.updateStatus);

module.exports = router;
