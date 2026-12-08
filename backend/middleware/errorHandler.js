exports.notFound = (req, res) =>
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });

exports.errorHandler = (err, req, res, next) => {
  if (err.name === 'ValidationError')
    return res.status(400).json({ success: false, message: 'Validation failed', errors: Object.values(err.errors).map(e => e.message) });
  if (err.code === 11000) {
    const keys = err.keyValue || err.keyPattern || {};
    if (keys.doctorId && keys.date && keys.timeSlot)
      return res.status(409).json({ success: false, message: 'This slot is already booked' });
    return res.status(409).json({ success: false, message: `Duplicate value for: ${Object.keys(keys).join(', ')}` });
  }
  if (err.name === 'CastError')
    return res.status(400).json({ success: false, message: `Invalid ${err.path}` });
  console.error(err.message);
  res.status(err.status || 500).json({ success: false, message: err.status ? err.message : 'Internal server error' });
};
