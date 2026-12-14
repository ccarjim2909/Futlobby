import Partido from '../models/Partido.js';

const CAMPOS_PERMITIDOS = [
  'título',
  'fecha',
  'hora',
  'modalidad',
  'precio',
  'maximoJugadores',
];

export async function crearPartido(req, res, next) {
  const datosPartido = {};
  for (const campo of CAMPOS_PERMITIDOS) {
    if (req.body[campo] !== undefined) {
      datosPartido[campo] = req.body[campo];
    }
  }

  datosPartido.organizador = req.user.id;

  const partido = new Partido(datosPartido);
  try {
    await partido.save();
  } catch (error) {
    if (error.name === 'ValidationError') {
      error.status = 400;
      return next(error);
    }
    return next(error);
  }

  return res.status(201).json({
    message: 'Partido creado correctamente',
    partido: {
      id: partido._id,
      título: partido.título,
      fecha: partido.fecha,
      hora: partido.hora,
      modalidad: partido.modalidad,
      precio: partido.precio,
      maximoJugadores: partido.maximoJugadores,
      organizador: partido.organizador,
    },
  });
}
