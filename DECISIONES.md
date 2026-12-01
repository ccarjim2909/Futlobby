# Decisiones técnicas aprobadas — Futlobby

## 2026-12-01 · #3 Servidor (Sprint 1)

- Stack: Node.js + Express + Mongoose, JavaScript con ES modules (`"type": "module"`).
- `server/` y `client/` son proyectos npm independientes, cada uno con su `package.json` y `package-lock.json`.
- Configuración centralizada en `server/src/config/` (variables de entorno y conexión a MongoDB).
- Una sola conexión de Mongoose compartida; BD de desarrollo `cata`, BD de pruebas `cata_test`.
- `app.js` exporta la app Express sin escuchar; `server.js` conecta primero y luego llama a `app.listen(port)`.
- Puerto 3000 por defecto; `.env` y `node_modules/` en `.gitignore`; `.env.example` sin valores reales.
