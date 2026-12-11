const HttpError = require('../utils/httpError');
const { isValidDateString, todayUtc } = require('../utils/dates');

const slots = ['morning_fasting', 'after_breakfast', 'after_lunch', 'after_dinner'];
function validateReading(req, res, next) {
  const { reading_date, time_slot, glucose_value } = req.body || {};
  const errors = [];
  if (!isValidDateString(reading_date)) errors.push('reading_date must be a valid YYYY-MM-DD date');
  else if (reading_date > todayUtc()) errors.push('Future reading dates are not allowed');
  if (!slots.includes(time_slot)) errors.push('time_slot must be one of the four supported slots');
  if (!Number.isInteger(glucose_value) || glucose_value < 40 || glucose_value > 600)
    errors.push('glucose_value must be a whole number between 40 and 600');
  if (errors.length) return next(new HttpError(400, 'Validation failed', errors));
  next();
}
module.exports = { validateReading, slots };
