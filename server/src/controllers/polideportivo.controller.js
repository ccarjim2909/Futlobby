import Polideportivo from '../models/Polideportivo.js';

const MENSAJE_DUPLICADO = 'Ya existe este polideportivo';

export async function crearPolideportivo(req, res, next) {
  const { nombre, direccion, ciudad } = req.body;

  const nombreNormalizado = String(nombre).trim().toLowerCase();

  const existente = await Polideportivo.findOne({ nombre: nombreNormalizado });
  if (existente) {
    const error = new Error(MENSAJE_DUPLICADO);
    error.status = 409;
    return next(error);
  }

  const polideportivo = new Polideportivo({
    nombre: nombreNormalizado,
    direccion: String(direccion).trim(),
    ciudad: String(ciudad).trim(),
  });

  try {
    await polideportivo.save();
  } catch (error) {
    if (error.code === 11000) {
      const conflict = new Error(MENSAJE_DUPLICADO);
      conflict.status = 409;
      return next(conflict);
    }
    if (error.name === 'ValidationError') {
      error.status = 400;
      return next(error);
    }
    return next(error);
  }

  return res.status(201).json({
    message: 'Polideportivo registrado correctamente',
    polideportivo: {
      id: polideportivo._id,
      nombre: polideportivo.nombre,
      direccion: polideportivo.direccion,
      ciudad: polideportivo.ciudad,
      disponible: polideportivo.disponible,
    },
  });
}

export async function listarPolideportivos(_req, res, next) {
  try {
    const polideportivos = await Polideportivo.find({ disponible: true }).sort({
      nombre: 1,
    });
    return res.status(200).json({
      message: 'Polideportivos disponibles',
      polideportivos,
    });
  } catch (error) {
    return next(error);
  }
}
