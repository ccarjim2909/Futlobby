import mongoose from 'mongoose';

const polideportivoSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    direccion: {
      type: String,
      required: true,
      trim: true,
    },
    ciudad: {
      type: String,
      required: true,
      trim: true,
    },
    disponible: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

polideportivoSchema.pre('save', async function () {
  if (this.isModified('nombre')) {
    this.nombre = this.nombre.trim().toLowerCase();
  }
});

export default mongoose.model('Polideportivo', polideportivoSchema);
