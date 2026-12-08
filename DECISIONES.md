# Decisiones técnicas aprobadas — Futlobby

## 2026-12-01 · #3 Servidor (Sprint 1)

- Stack: Node.js + Express + Mongoose, JavaScript con ES modules (`"type": "module"`).
- `server/` y `client/` son proyectos npm independientes, cada uno con su `package.json` y `package-lock.json`.
- Configuración centralizada en `server/src/config/` (variables de entorno y conexión a MongoDB).
- Una sola conexión de Mongoose compartida; BD de desarrollo `cata`, BD de pruebas `cata_test`.
- `app.js` exporta la app Express sin escuchar; `server.js` conecta primero y luego llama a `app.listen(port)`.
- Puerto 3000 por defecto; `.env` y `node_modules/` en `.gitignore`; `.env.example` sin valores reales.

2026-12-07 · #3 Servidor (Sprint 1) · Registro de usuarios
- Endpoint: POST /api/auth/register
- Arquitectura backend: ruta (auth.js) → controlador (auth.controller.js) → modelo (User.js)
- Validación backend: middleware dedicado (server/src/middlewares/validateRegister.js) con JavaScript puro, sin dependencias nuevas
- Duplicados backend: consulta previa con User.findOne() para email y username, respuesta 409 si existen
- Contraseña backend: política mínima (8 caracteres, 1 mayúscula, 1 minúscula, 1 número, 1 especial), hasheada con bcryptjs en pre('save') del modelo
- Respuesta exitosa backend: 201 con { message: 'Usuario registrado correctamente' }, sin devolver password
- app.js: se añadió express.json() para parsear cuerpos JSON en las peticiones
- Sin autenticación/JWT en este punto (se deja para una funcionalidad posterior)

2026-12-07 · #3 Cliente (Sprint 1) · Registro de usuarios
- Endpoint consumido: POST /api/auth/register mediante fetch desde client/src/api.js
- Arquitectura frontend: componente Register.jsx con validación en cliente, estado de carga, mensajes de error del backend y confirmación de éxito
- URL base: constante en client/src/api.js con valor por defecto '/api/auth/register' (usa el proxy de Vite ya configurado en vite.config.js)
- Integración en App.jsx: botón "Crear cuenta" que monta <Register />
- Pruebas: client/src/Register.test.jsx con 8 pruebas (renderizado, validación, envío, éxito, duplicado, error de red)
- Sin variables de entorno ni configuración especial de Vite para la URL del registro
