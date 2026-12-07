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
- Arquitectura: ruta (auth.js) → controlador (auth.controller.js) → modelo (User.js)
- Validación: middleware dedicado (server/src/middlewares/validateRegister.js) con JavaScript puro, sin dependencias nuevas
- Duplicados: consulta previa con User.findOne() para email y username, respuesta 409 si existen
- Contraseña: política mínima (8 caracteres, 1 mayúscula, 1 minúscula, 1 número, 1 especial), hasheada con bcryptjs en pre('save') del modelo
- Respuesta exitosa: 201 con { message: 'Usuario registrado correctamente' }
- Sin autenticación/JWT en este punto (se deja para una funcionalidad posterior)
