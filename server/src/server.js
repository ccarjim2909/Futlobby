import app from './app.js';
import { connectDB, PORT, MONGODB_URI } from './config/index.js';

if (!MONGODB_URI) {
  console.error('Error: falta la variable de entorno MONGODB_URI.');
  console.error('Copia server/.env.example a server/.env y rellena los valores.');
  process.exit(1);
}

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`API listening on http://localhost:${PORT}`);
    });
  })
  .catch(() => {
    process.exit(1);
  });
