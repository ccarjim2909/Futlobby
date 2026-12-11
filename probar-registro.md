# Guía de prueba: registro de usuarios y base de datos

Esta guía explica cómo comprobar, paso a paso desde el navegador, que el flujo de registro de Futlobby funciona y que los usuarios se guardan correctamente en MongoDB.

---

## 1. Prerrequisitos

Antes de empezar, asegúrate de tener:

- **MongoDB** instalado y ejecutándose en `127.0.0.1:27017`.
- Dependencias instaladas en ambos proyectos:
  ```bash
  cd server && npm install
  cd ../client && npm install
  ```
- Un archivo `server/.env` creado a partir de `server/.env.example`:
  ```bash
  cd server && cp .env.example .env
  ```
  Su contenido debe ser algo como:
  ```
  MONGODB_URI=mongodb://127.0.0.1:27017/cata
  PORT=3000
  ```

---

## 2. Arrancar el servidor backend

En una terminal, desde la carpeta `server/`:

```bash
npm run dev
```

Debes ver:

```
MongoDB connected
API listening on http://localhost:3000
```

El backend queda escuchando en el **puerto 3000**. Este puerto solo sirve la API; no tiene interfaz visual.

---

## 3. Arrancar el cliente (frontend)

En otra terminal, desde la carpeta `client/`:

```bash
npm run dev
```

Vite levantará el servidor de desarrollo, normalmente en:

```
http://localhost:5173
```

Este es el puerto que debes abrir en el navegador. Vite tiene un proxy configurado que redirige las peticiones a `/api` hacia el backend en el puerto 3000.

---

## 4. Probar el registro desde el navegador

1. Abre el navegador en:
   ```
   http://localhost:5173
   ```

2. Haz clic en el botón **Crear cuenta**.

3. Rellena el formulario con datos válidos, por ejemplo:
   - Nombre completo: `Juan Pérez`
   - Nombre de usuario: `juanperez`
   - Correo electrónico: `juan@example.com`
   - Contraseña: `Aa1!bbbb`

4. Haz clic en **Registrarse**.

### Qué debes ver

- Mientras se envía, el botón se deshabilita y pone *Registrando…*.
- Si todo va bien, aparece la pantalla **Registro completado** con el mensaje *Te has registrado correctamente. Ya puedes iniciar sesión.*
- En la pestaña **Red** del navegador (F12 → Red), la petición `POST /api/auth/register` debe devolver **201** con cuerpo:
  ```json
  { "message": "Usuario registrado correctamente" }
  ```
  **No debe aparecer el campo `password` en la respuesta.**

---

## 5. Probar casos de error

### Email duplicado

1. Vuelve al inicio y haz clic en **Crear cuenta** otra vez.
2. Usa el mismo email (`juan@example.com`) pero cambia el username (por ejemplo, `juanperez2`).
3. Envía el formulario.
4. Deberías ver el mensaje: *El correo electrónico ya está registrado* (código 409).

### Validación en cliente (sin llegar al servidor)

Prueba cada campo vacío o inválido y verifica que el botón **no** se pone en estado *Registrando…*:

| Campo | Valor inválido | Mensaje esperado |
|-------|---------------|------------------|
| Nombre completo | vacío | *El nombre es obligatorio* |
| Nombre de usuario | vacío | *El nombre de usuario es obligatorio* |
| Correo electrónico | `no-es-un-email` | *El correo electrónico no es válido* |
| Contraseña | `debil` | *La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula, un número y un carácter especial* |

---

## 6. Verificar que el usuario se guardó en la base de datos

### Con `mongosh` (terminal)

Desde una terminal:

```bash
mongosh
```

Dentro de la shell de MongoDB:

```js
use cata
db.users.find()
```

Para ver los usuarios sin mostrar la contraseña hasheada:

```js
db.users.find({}, { password: 0 })
```

Para buscar un usuario concreto:

```js
db.users.findOne({ email: "juan@example.com" }, { password: 0 })
```

### Con MongoDB Compass (interfaz gráfica)

1. Abre [MongoDB Compass](https://www.mongodb.com/products/compass).
2. Conéctate a `mongodb://127.0.0.1:27017`.
3. Abre la base de datos `cata`.
4. Abre la colección `users`.
5. Deberías ver el documento del usuario que acabas de registrar.

![Captura de registro](src/img/testregistro.png)

---

## 7. Detener los servidores

En cada terminal donde tengas corriendo `npm run dev`, presiona `Ctrl+C` para detener el servidor correspondiente.

---

## Resumen rápido

| Paso | Acción | Puerto |
|------|--------|--------|
| 1 | `cd server && npm run dev` | 3000 (API) |
| 2 | `cd client && npm run dev` | 5173 (navegador) |
| 3 | Abrir `http://localhost:5173` | — |
| 4 | Registrar usuario y revisar Red → 201 | — |
| 5 | `mongosh` → `use cata` → `db.users.find()` | — |

## Registrar usuario

curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Juan Pérez","username":"juanperez","email":"juan@example.com","password":"Aa1!bbbb"}'

## Comprobar users
