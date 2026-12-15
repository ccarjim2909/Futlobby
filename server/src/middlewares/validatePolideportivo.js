export function validatePolideportivo(req, res, next) {
  const { nombre, direccion, ciudad } = req.body;

  const requiredFields = { nombre, direccion, ciudad };
  const missing = Object.entries(requiredFields).find(
    ([, value]) => value === undefined || value === null || String(value).trim().length === 0,
  );
  if (missing) {
    const error = new Error(`El campo ${missing[0]} es obligatorio`);
    error.status = 400;
    return next(error);
  }

  if (typeof nombre !== 'string' || nombre.trim().length === 0) {
    const error = new Error('El nombre es obligatorio');
    error.status = 400;
    return next(error);
  }

  if (typeof direccion !== 'string' || direccion.trim().length === 0) {
    const error = new Error('La dirección es obligatoria');
    error.status = 400;
    return next(error);
  }

  if (typeof ciudad !== 'string' || ciudad.trim().length === 0) {
    const error = new Error('La ciudad es obligatoria');
    error.status = 400;
    return next(error);
  }

  next();
}
