const router = require('express').Router();
const controller = require('../controllers/report.controller');
const authenticate = require('../middleware/auth.middleware');
router.use(authenticate);
router.get('/daily', controller.daily);
router.get('/month-to-date', controller.monthToDate);
router.get('/previous-month', controller.previousMonth);
module.exports = router;
