export function errorHandler(err, req, res, _next) {
  const status = typeof err.status === 'number' && err.status >= 400 && err.status <= 599
    ? err.status
    : 500;

  const message = typeof err.message === 'string' && err.message.trim() !== ''
    ? err.message
    : 'Internal Server Error';

  if (process.env.NODE_ENV !== 'production') {
    console.error(err.stack || err);
  }

  res.status(status).json({ error: message });
}
