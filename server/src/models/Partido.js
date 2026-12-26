import mongoose from 'mongoose';

const partidoSchema = new mongoose.Schema(
  {
    título: {
      type: String,
      required: true,
      trim: true,
    },
    fecha: {
      type: Date,
      required: true,
    },
    hora: {
      type: String,
      required: true,
      trim: true,
    },
    modalidad: {
      type: String,
      required: true,
      trim: true,
      enum: ['F5', 'F7', 'F11'],
    },
    precio: {
      type: Number,
      required: true,
      min: 0,
    },
    maximoJugadores: {
      type: Number,
      required: true,
      min: 1,
    },
    estado: {
      type: String,
      required: true,
      enum: ['abierta', 'completa', 'cancelada'],
      default: 'abierta',
    },
    plazasOcupadas: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    organizador: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    polideportivo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Polideportivo',
      required: true,
    },
  },
  { timestamps: true },
);

export default mongoose.model('Partido', partidoSchema);
