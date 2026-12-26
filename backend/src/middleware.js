function requestLogger(req, res, next) {
  console.log(new Date().toISOString(), req.method, req.path);
  next();
}

function errorHandler(err, req, res, _next) {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
}

module.exports = { requestLogger, errorHandler };