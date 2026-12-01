import mongoose from 'mongoose';

export const PORT = process.env.PORT || 3000;
export const MONGODB_URI = process.env.MONGODB_URI;

export async function connectDB() {
  if (!MONGODB_URI) {
    console.error('Error: falta la variable de entorno MONGODB_URI.');
    console.error('Copia server/.env.example a server/.env y rellena los valores.');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('MongoDB connected');
  } catch (error) {
    console.error('Error conectando a MongoDB. Comprueba que la URI es correcta y que el servidor de MongoDB está activo.');
    process.exit(1);
  }
}
