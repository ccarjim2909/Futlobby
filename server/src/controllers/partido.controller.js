import Partido from '../models/Partido.js';
import Polideportivo from '../models/Polideportivo.js';

const CAMPOS_PERMITIDOS = [
  'título',
  'fecha',
  'hora',
  'modalidad',
  'precio',
  'maximoJugadores',
  'polideportivo',
];

export async function crearPartido(req, res, next) {
  const datosPartido = {};
  for (const campo of CAMPOS_PERMITIDOS) {
    if (req.body[campo] !== undefined) {
      datosPartido[campo] = req.body[campo];
    }
  }

  datosPartido.organizador = req.user.id;

  const polideportivo = await Polideportivo.findById(datosPartido.polideportivo);
  if (!polideportivo) {
    const error = new Error('El polideportivo seleccionado no existe');
    error.status = 400;
    return next(error);
  }
  if (!polideportivo.disponible) {
    const error = new Error('El polideportivo seleccionado no está disponible');
    error.status = 400;
    return next(error);
  }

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

  await partido.populate('polideportivo', 'nombre direccion ciudad');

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
      estado: partido.estado,
      plazasOcupadas: partido.plazasOcupadas,
      organizador: partido.organizador,
      polideportivo: partido.polideportivo,
    },
  });
}

export async function obtenerPartido(req, res, next) {
  const { id } = req.params;

  if (!/^[0-9a-fA-F]{24}$/.test(id)) {
    const error = new Error('El identificador del partido no es válido');
    error.status = 400;
    return next(error);
  }

  try {
    const partido = await Partido.findById(id).populate(
      'polideportivo',
      'nombre direccion ciudad',
    );
    if (!partido) {
      const error = new Error('Partido no encontrado');
      error.status = 404;
      return next(error);
    }

    return res.status(200).json({
      message: 'Partido encontrado',
      partido: {
        id: partido._id,
        título: partido.título,
        fecha: partido.fecha,
        hora: partido.hora,
        modalidad: partido.modalidad,
        precio: partido.precio,
        maximoJugadores: partido.maximoJugadores,
        estado: partido.estado,
        plazasOcupadas: partido.plazasOcupadas,
        organizador: partido.organizador,
        polideportivo: partido.polideportivo,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function listarPartidos(req, res, next) {
  try {
    const partidos = await Partido.find({ organizador: req.user.id })
      .populate('organizador', 'name email')
      .populate('polideportivo', 'nombre direccion ciudad')
      .sort({ fecha: 1, hora: 1 });

    return res.status(200).json({
      partidos: partidos.map((p) => ({
        id: p._id,
        título: p.título,
        fecha: p.fecha,
        hora: p.hora,
        modalidad: p.modalidad,
        precio: p.precio,
        maximoJugadores: p.maximoJugadores,
        estado: p.estado,
        plazasOcupadas: p.plazasOcupadas,
        organizador: p.organizador,
        polideportivo: p.polideportivo,
      })),
    });
  } catch (error) {
    return next(error);
  }
}

export async function listarPartidosPublicos(req, res, next) {
  try {
    const partidos = await Partido.find()
      .populate('organizador', 'name email')
      .populate('polideportivo', 'nombre direccion ciudad')
      .sort({ fecha: 1, hora: 1 });

    return res.status(200).json({
      partidos: partidos.map((p) => ({
        id: p._id,
        título: p.título,
        fecha: p.fecha,
        hora: p.hora,
        modalidad: p.modalidad,
        precio: p.precio,
        maximoJugadores: p.maximoJugadores,
        estado: p.estado,
        plazasOcupadas: p.plazasOcupadas,
        organizador: p.organizador,
        polideportivo: p.polideportivo,
      })),
    });
  } catch (error) {
    return next(error);
  }
}
