function notFound(req, res) {
  res.status(404).json({ success: false, message: 'Endpoint not found', errors: [] });
}
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  let status = err.status || 500;
  let message = err.message || 'Internal server error';
  if (err.code === '23505') { status = 409; message = 'A reading already exists for this date and time slot'; }
  if (err.code === '23514') { status = 400; message = err.message || 'Database constraint validation failed'; }
  if (err.code === '23503') { status = 400; message = 'Invalid related record'; }
  if (status >= 500) message = 'Internal server error';
  res.status(status).json({ success: false, message, errors: err.errors || [] });
}
module.exports = { notFound, errorHandler };
