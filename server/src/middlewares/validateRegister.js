const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/;

export function validateRegister(req, res, next) {
  const { name, username, email, password, ciudad, nivel, disponibilidadPortero, acceptedTerms } = req.body;

  const requiredFields = { name, username, email, password, ciudad, nivel, disponibilidadPortero };
  const missing = Object.entries(requiredFields).find(([, value]) => !value || String(value).trim().length === 0);
  if (missing) {
    const error = new Error(`El campo ${missing[0]} es obligatorio`);
    error.status = 400;
    return next(error);
  }

  if (typeof name !== 'string' || name.trim().length === 0) {
    const error = new Error('El nombre es obligatorio');
    error.status = 400;
    return next(error);
  }

  if (typeof username !== 'string' || username.trim().length === 0) {
    const error = new Error('El nombre de usuario es obligatorio');
    error.status = 400;
    return next(error);
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    const error = new Error('El correo electrónico no es válido');
    error.status = 400;
    return next(error);
  }

  if (!passwordRegex.test(password)) {
    const error = new Error(
      'La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula, un número y un carácter especial',
    );
    error.status = 400;
    return next(error);
  }

  const nivelesValidos = ['Principiante', 'Intermedio', 'Avanzado'];
  if (!nivelesValidos.includes(nivel)) {
    const error = new Error('El nivel debe ser Principiante, Intermedio o Avanzado');
    error.status = 400;
    return next(error);
  }

  const porterosValidos = ['si', 'no', 'si_es_necesario'];
  if (!porterosValidos.includes(disponibilidadPortero)) {
    const error = new Error('La disponibilidad de portero debe ser si, no o si_es_necesario');
    error.status = 400;
    return next(error);
  }

  if (acceptedTerms !== true) {
    const error = new Error('Debes aceptar los términos y la política de privacidad');
    error.status = 400;
    return next(error);
  }

  next();
}
