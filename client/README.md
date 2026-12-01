# Futlobby — Cliente

Frontend de Futlobby construido con **React + Vite**.

## Requisitos

- Node.js (v20 o superior)
- npm (v10 o superior)

## Instalación

Desde la carpeta `client/`:

```bash
npm install
```

## Scripts disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Inicia el servidor de desarrollo en `http://localhost:5173` |
| `npm run build` | Genera la build de producción en `dist/` |
| `npm run preview` | Previsualiza la build de producción localmente |
| `npm test` | Ejecuta las pruebas con Vitest |
| `npm run lint` | Ejecuta ESLint sobre el código fuente |

## Proxy de API

Las peticiones a `/api` se redirigen a `http://127.0.0.1:3000` (backend de Futlobby) mediante el proxy configurado en `vite.config.js`.

## Pruebas

Las pruebas se escriben con Vitest y Testing Library en `src/*.test.jsx`. Ejecuta:

```bash
npm test
```

## Linter

El proyecto usa ESLint con la configuración flat (`eslint.config.js`). Ejecuta:

```bash
npm run lint
```
