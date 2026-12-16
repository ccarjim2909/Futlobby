# Reporte de falso positivo — CodeQL `js/missing-token-validation`

## 1. Alerta reportada

- **Regla:** `js/missing-token-validation` (CodeQL)
- **Archivo:** `server/src/app.js:20` (`app.use(cookieParser())`)
- **Descripción de la regla:** Websites que rely on cookie-based authentication may be vulnerable to CSRF. A state-changing request should include a secret token so the request cannot be forged by an attacker.
- **Estado:** **Falso positivo confirmado** — reportado como tal por el equipo de Futlobby.
- **Fecha:** 15/12/2026

## 2. Contexto

La alerta señala que el middleware `cookieParser()` sirve peticiones sin protección CSRF. Sin embargo, la aplicación **sí tiene protección CSRF implementada y verificada**. CodeQL no la detecta porque su análisis estático no rastrea el flujo de datos a través del límite de módulo donde reside el middleware CSRF.

## 3. Protección CSRF realmente implementada

### 3.1 Middleware CSRF (`server/src/middlewares/csrf.js`)
Se utiliza la librería `csrf-csrf` (patrón double-submit cookie) con la siguiente configuración:
- `getSecret`: derivado de `JWT_SECRET` mediante HMAC-SHA256.
- `getSessionIdentifier`: leído de la cookie `sid`.
- Cookie `csrf` con `SameSite=Strict`, `httpOnly`, `secure` (en producción).
- Token leído de la cabecera `X-CSRF-Token`.
- Respuesta ante token inválido o ausente: **403** con código `EBADCSRFTOKEN`.

### 3.2 Aplicación en `server/src/app.js`
- `app.js:41` — `asegurarSid`: garantiza que la cookie `sid` exista antes de validar CSRF.
- `app.js:42-44` — `GET /api/csrf-token`: expone el token CSRF (exento de protección, es un GET).
- `app.js:45` — `doubleCsrfProtection`: aplicado globalmente **después** del endpoint de token, protegiendo solo métodos mutantes (POST/PUT/PATCH/DELETE).

### 3.3 Decisión aprobada
Documentada en `DECISIONES.md` (entrada #131, 2026-12-15): dependencia `csrf-csrf`, middleware, endpoint de token y tests con protección real (sin token → 403).

## 4. Por qué CodeQL no la detecta (falso positivo)

CodeQL realiza **análisis estático de flujo de datos (taint tracking)**. Encuentra `cookieParser()` en `app.js:20` y busca validación de token CSRF en el recorrido de la petición. Como `doubleCsrfProtection` vive en otro módulo (`csrf.js`) y se conecta mediante el encadenamiento de middlewares de Express, CodeQL no logra rastrear que las peticiones que pasan por `cookieParser()` también pasan por el middleware CSRF. No ejecuta código real; solo busca patrones estáticos.

## 5. Evidencia de pruebas

Se creó `server/tests/csrf.test.js` con 3 tests que verifican directamente la protección CSRF sobre la ruta mutante `POST /api/auth/register`:

| Test | Petición | Cookies | `X-CSRF-Token` | Resultado esperado |
|---|---|---|---|---|
| 1 | `POST /api/auth/register` | ninguna | ninguna | **403** |
| 2 | `POST /api/auth/register` | `sid` + `csrf` | ninguna | **403** |
| 3 | `POST /api/auth/register` | `sid` + `csrf` | presente | **201** |

Los tests 1 y 2 demuestran que, sin token CSRF, el servidor rechaza la petición mutante con 403. El test 3 demuestra que, con token válido, la petición legítima es aceptada.

### Resultados de ejecución
- `npm test` (servidor): **52 pruebas, 12 archivos, todas pasan** (49 originales + 3 nuevas de CSRF).
- `npm run lint` (servidor): **sin errores**.

## 6. Conclusión

La aplicación **no es vulnerable a CSRF**. La protección está implementada de forma real y verificable. La alerta de CodeQL es un falso positivo causado por la limitación del análisis estático al no rastrear el flujo de datos a través del límite de módulo.

**Decisión del equipo:** no se modifica el código. Se reporta como falso positivo. La protección se mantiene y se verifica con los tests de CSRF en cada ejecución de `npm test`.
