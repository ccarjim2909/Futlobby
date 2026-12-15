const horaRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
const modalidadesValidas = ['F5', 'F7', 'F11'];

export function validatePartido(req, res, next) {
  const { titulo, fecha, hora, modalidad, precio, maximoJugadores, polideportivo } = req.body;

  const requiredFields = { titulo, fecha, hora, modalidad, precio, maximoJugadores, polideportivo };
  const missing = Object.entries(requiredFields).find(([, value]) => value === undefined || value === null || value === '');
  if (missing) {
    const error = new Error(`El campo ${missing[0]} es obligatorio`);
    error.status = 400;
    return next(error);
  }

  if (typeof polideportivo !== 'string' || !/^[0-9a-fA-F]{24}$/.test(polideportivo)) {
    const error = new Error('El polideportivo debe ser un identificador válido');
    error.status = 400;
    return next(error);
  }

  if (typeof titulo !== 'string' || titulo.trim().length === 0) {
    const error = new Error('El titulo es obligatorio');
    error.status = 400;
    return next(error);
  }

  const fechaDate = new Date(fecha);
  if (isNaN(fechaDate.getTime())) {
    const error = new Error('La fecha no es válida');
    error.status = 400;
    return next(error);
  }

  if (!horaRegex.test(hora)) {
    const error = new Error('La hora debe tener el formato HH:mm');
    error.status = 400;
    return next(error);
  }

  if (!modalidadesValidas.includes(modalidad)) {
    const error = new Error('La modalidad debe ser F5, F7 o F11');
    error.status = 400;
    return next(error);
  }

  const precioNumero = Number(precio);
  if (!Number.isFinite(precioNumero) || precioNumero <= 0) {
    const error = new Error('El precio debe ser un número mayor que 0');
    error.status = 400;
    return next(error);
  }

  const maximoJugadoresNumero = Number(maximoJugadores);
  if (!Number.isInteger(maximoJugadoresNumero) || maximoJugadoresNumero <= 0) {
    const error = new Error('El número máximo de jugadores debe ser un entero mayor que 0');
    error.status = 400;
    return next(error);
  }

  next();
}
