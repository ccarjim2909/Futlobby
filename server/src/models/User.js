import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Por favor, introduce un correo electrónico válido',
      ],
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    ciudad: {
      type: String,
      required: true,
      trim: true,
    },
    nivel: {
      type: String,
      required: true,
      trim: true,
      enum: ['Principiante', 'Intermedio', 'Avanzado'],
    },
    disponibilidadPortero: {
      type: String,
      required: true,
      trim: true,
      enum: ['si', 'no', 'si_es_necesario'],
    },
  },
  { timestamps: true },
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

export default mongoose.model('User', userSchema);
