import mongoose from 'mongoose';

const CONFIG_ERRORS = {
  MISSING_URI: 'MISSING_URI',
  INVALID_URI: 'INVALID_URI',
  DB_CONNECTION_FAILED: 'DB_CONNECTION_FAILED',
};

const isValidUri = (uri) => {
  if (typeof uri !== 'string') return false;
  return uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://');
};

const isValidPort = (port) => {
  const parsed = Number(port);
  return Number.isInteger(parsed) && parsed > 0 && parsed < 65536;
};

export const PORT = process.env.PORT || 3000;
export const MONGODB_URI = process.env.MONGODB_URI;
export const NODE_ENV = process.env.NODE_ENV || 'development';
export const JWT_SECRET =
  process.env.JWT_SECRET || 'clave-secreta-de-desarrollo-cambiar-en-produccion';
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';

export function validateEnv() {
  if (!MONGODB_URI) {
    console.error('Error de configuración: falta la variable de entorno MONGODB_URI.');
    console.error('Copia server/.env.example a server/.env y rellena los valores.');
    process.exit(1);
  }

  if (
    NODE_ENV === 'production' &&
    JWT_SECRET === 'clave-secreta-de-desarrollo-cambiar-en-produccion'
  ) {
    console.error(
      'Error de configuración: falta la variable de entorno JWT_SECRET en producción.',
    );
    process.exit(1);
  }

  if (!isValidUri(MONGODB_URI)) {
    console.error('Error de configuración: el valor de MONGODB_URI no es una URI de MongoDB válida.');
    process.exit(1);
  }

  if (!isValidPort(PORT)) {
    console.error('Error de configuración: PORT debe ser un número de puerto válido (1-65535).');
    process.exit(1);
  }
}

export async function connectDB() {
  validateEnv();

  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('MongoDB connected');
  } catch (error) {
    console.error('Error conectando a MongoDB. Comprueba que el servidor de MongoDB está activo.');
    process.exit(1);
  }
}

export { CONFIG_ERRORS };
