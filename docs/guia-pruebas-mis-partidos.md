# Guía de pruebas — "Mis partidos" (consulta de partidos creados por el organizador)

Esta guía recoge los pasos para levantar el entorno completo y comprobar el flujo de consulta de partidos creados por el organizador autenticado, tal como se ha implementado en esta sesión.

---

## 1. Requisitos previos

- Node.js y npm instalados.
- MongoDB accesible en `127.0.0.1:27017`.
- Dos terminales abiertas (una para el servidor, otra para el cliente).

---

## 2. Levantar la base de datos (MongoDB)

Comprobar si ya hay un MongoDB escuchando en el puerto 27017:

```bash
sudo ss -tulpn | grep 27017
```

- Si aparece un proceso `mongod`, no hay que hacer nada más.
- Si no hay ninguno, se puede levantar con Docker:

```bash
docker run -d -p 27017:27017 --name mongo mongo
```

Si el puerto 27017 está ocupado y se prefiere Docker, mapearlo a otro puerto y actualizar `MONGODB_URI` en `server/.env`:

```bash
docker run -d -p 27018:27017 --name mongo mongo
```

---

## 3. Configurar y levantar el servidor (puerto 3000)

Desde la carpeta `server/`:

```bash
cd server
```

### 3.1. Variables de entorno

Copiar `server/.env.example` a `server/.env` y editarlo con los valores de desarrollo:

```
MONGODB_URI=mongodb://127.0.0.1:27017/cata
PORT=3000
JWT_SECRET=clave-secreta-de-desarrollo-cambiar-en-produccion
JWT_EXPIRES_IN=1d
```

> `JWT_SECRET` es solo para desarrollo. En producción debe cambiarse y no subirse al repositorio.

### 3.2. Instalar dependencias y arrancar

```bash
npm ci
npm run dev
```

El servidor escucha en `http://localhost:3000`.

---

## 4. Levantar el cliente (puerto 5173)

Desde una segunda terminal, en la carpeta `client/`:

```bash
cd client
npm ci
npm run dev
```

La aplicación se abre en `http://localhost:5173`.

> **Importante:** No abrir `client/index.html` con Live Server (127.0.0.1:5500). Es una app React que necesita Vite para compilar; abrirla directamente mostrará una página en blanco y las llamadas a la API no funcionarán sin el servidor del paso 3 arrancado.

El cliente usa un proxy de Vite (`vite.config.js`) que reenvía todas las peticiones que empiezan por `/api` a `http://127.0.0.1:3000`.

---

## 5. Crear una cuenta e iniciar sesión

1. En `http://localhost:5173`, pulsar **"Crear cuenta"**.
2. Rellenar el formulario de registro (nombre, usuario, email, contraseña, ciudad, nivel, disponibilidad portero, aceptar términos).
3. Volver al inicio y pulsar **"Iniciar sesión"**.
4. Introducir correo y contraseña.

La sesión se guarda en una cookie `token` (HttpOnly, SameSite=Strict, secure) que dura 24 horas.

---

## 6. Crear un partido (opcional, para tener datos que consultar)

Con la sesión iniciada:

1. Pulsar **"Crear partido"**.
2. Rellenar el formulario:
   - Título: texto no vacío (ej. "Partido de los viernes").
   - Fecha: fecha válida (ej. `2026-12-18`).
   - Hora: formato `HH:mm` (ej. `20:30`).
   - Modalidad: `F5`, `F7` o `F11`.
   - Precio: número mayor que 0 (ej. `5`).
   - Máximo de jugadores: entero mayor que 0 (ej. `10`).
3. Pulsar "Crear partido".

Se recibe una respuesta `201` con "Partido creado correctamente". El partido queda asociado al usuario autenticado como organizador.

**Por terminal (alternativa):** se necesita la cookie `token` de la sesión (se obtiene con `curl -c cookies.txt` al hacer login, o copiando su valor desde las herramientas del navegador: F12 → Application → Cookies → `http://localhost:5173`).

```bash
curl -X POST http://localhost:3000/api/partidos \
  -H "Content-Type: application/json" \
  -H "Cookie: token=VALOR_DE_LA_COOKIE" \
  -d '{"título":"Partido de los viernes","fecha":"2026-12-18","hora":"20:30","modalidad":"F5","precio":5,"maximoJugadores":10}'
```

> La cookie es equivalente a una contraseña durante 24 horas: no compartir ni subir al repositorio.

---

## 7. Consultar "Mis partidos"

Con la sesión iniciada, en `http://localhost:5173`:

1. Pulsar **"Mis partidos"** (botón que aparece junto a "Crear partido" cuando hay sesión activa).
2. Se muestra una lista con los partidos creados por el usuario con la sesión activa, ordenados por fecha y hora (más próxima primero).

Cada resultado muestra:
- **Título**
- **Fecha** (formato `dd/mm/yy`)
- **Hora** (formato `hh:mm`)
- **Modalidad** (`F5`, `F7` o `F11`)
- **Precio** (en euros, con 2 decimales)
- **Plazas** (`maximoJugadores`)
- **Organizador** (nombre y email del usuario autenticado)

### Caso vacío

Si el usuario no ha creado ningún partido, se muestra el mensaje:

> "Vaya, parece que no hay partidos planeados en éste momento, ¿te animas a crear tu uno?"

con un enlace/botón que lleva a la vista de crear partido.

### Caso de error

- **Sin sesión válida (401):** el backend devuelve error y el frontend muestra un mensaje avisando de que se redirigirá a la pantalla de inicio de sesión.
- **Error de red o servidor (500):** se muestra un mensaje genérico en pantalla sin colapsar la aplicación.
- **Aislamiento de datos:** un partido creado con otra cuenta de usuario **no aparece** en "Mis partidos" de este usuario, porque el backend filtra estrictamente por `organizador = req.user.id`.

---

## 8. API equivalente

El endpoint consumido por el frontend es:

```
GET /api/partidos
```

- Exige la cookie de sesión (`credentials: 'include'`).
- Devuelve `200` con `{ partidos: [...] }` si la sesión es válida.
- Devuelve `401` si falta la cookie o el JWT es inválido/caducado.

---

## 9. Cambios realizados en esta sesión (resumen)

| Área | Archivo | Cambio |
|---|---|---|
| Backend ruta | `server/src/routes/partido.js` | Añadida `GET /api/partidos` protegida con `authenticate` |
| Backend controlador | `server/src/controllers/partido.controller.js` | Añadida `listarPartidos`: `Partido.find({ organizador: req.user.id }).populate('organizador', 'name email').sort({ fecha: 1, hora: 1 })` |
| Backend CORS | `server/src/app.js` | Middleware CORS para `http://localhost:5173` con `Access-Control-Allow-Credentials: true` y manejo de preflight `OPTIONS` |
| Frontend API | `client/src/api.js` | Nueva función `obtenerMisPartidos()` (`GET /api/partidos` con `credentials: 'include'`) |
| Frontend componente | `client/src/PartidosCreados.jsx` (nuevo) | Vista con estados de carga, vacío, error y renderizado de cards |
| Frontend navegación | `client/src/App.jsx` | Nueva vista `misPartidos` dentro de `<PrivateRoute>`, botón "Mis partidos", botón "Iniciar sesión" corregido (abre `Login` en lugar de llamar a `logout`) |
| Pruebas servidor | `server/tests/partidos/listarPartidos.test.js` (nuevo) | 3 pruebas: devuelve 200 solo partidos del usuario, 401 sin sesión, no devuelve partidos de otros organizadores |
| Pruebas cliente | `client/src/PartidosCreados.test.jsx` (nuevo) | 5 pruebas: carga, renderizado de cards, caso vacío, error servidor, error de red |
| Documentación | `DECISIONES.md` | Nueva entrada `2026-12-15 · Consulta de partidos creados por el organizador (Sprint 3)` |
| Documentación | `docs/propuesta/02-viabilidad-tecnica.md` | Tabla "Colección: partidos" actualizada al modelo real implementado |
| Documentación | `docs/consultas-partidos.md` (nuevo) | Informe de consultas a la colección Partido con ejemplos Mongoose |
| Documentación | `docs/guia-pruebas-mis-partidos.md` (nuevo) | Esta guía |

---

## 10. Comprobaciones automáticas ejecutadas

| Proyecto | Comando | Resultado |
|---|---|---|
| `server/` | `npm run lint` | Sin errores |
| `server/` | `npm test` | 34 pruebas pasadas (8 archivos) |
| `client/` | `npm run lint` | Sin errores |
| `client/` | `npm test` | 38 pruebas pasadas (5 archivos) |

---

Cuando quieras retomar la funcionalidad de "ver todos los partidos" (no solo los propios) o cualquier otra, solo hay que presentar el plan del siguiente trozo y esperar aprobación antes de editar nada.