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
    isGoalkeeper: {
      type: Boolean,
      default: false,
    },
    skillLevel: {
      type: Number,
      min: 1,
      max: 10,
    },
  },
  { timestamps: true },
);

userSchema.virtual('skillLevelLabel').get(function () {
  if (this.skillLevel === null || this.skillLevel === undefined) return undefined;
  if (this.skillLevel >= 1 && this.skillLevel <= 3) return 'principiante';
  if (this.skillLevel >= 4 && this.skillLevel <= 7) return 'intermedio';
  return 'avanzado';
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

export default mongoose.model('User', userSchema);
