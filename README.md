# Equipo 6

Vamos a desarrollar una aplicación de organización de equipos para jugadores casuales de fútbol.

## El problema
La dificultad para organizar partidos de fútbol de diferentes niveles de habilidad en los que participen jugadores no profesionales.

## El equipo

| Persona | GitHub | Rol técnico |
|---|---|---|
| Cristian Carrasco Jiménez | ccarjim2909 | Database Manager |
| Indalecio Domínguez Hita | indadominguez | Backend Manager |
| Jordi Antonio Vazquez | jvazlop| Despliegue |
| Daniel Eliseo Arjona Sevilla | darjdaw | Frontend Manager |

## Stack
Frontend React SPA, Node.js + Express, MongoDB + Mongoose.

## Cómo arrancarlo

Esta guía cubre el ciclo de desarrollo local del sprint: clonar, configurar variables de entorno, instalar dependencias, ejecutar lint y pruebas, y arrancar cliente y servidor.

### Prerrequisitos
- Node.js y npm instalados.
- Acceso a una base de datos MongoDB.

### 1. Clonar el repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
cd Futlobby
```

### 2. Copiar el archivo de variables de entorno del servidor

```bash
cp server/.env.example server/.env
```

Edita `server/.env` y define al menos `MONGODB_URI` con la cadena de conexión de tu MongoDB.

### 3. Instalar dependencias (independientemente en cada carpeta)

```bash
cd client && npm ci
cd ../server && npm ci
```

### 4. Ejecutar el linter (independientemente en cada carpeta)

```bash
cd client && npm run lint
cd ../server && npm run lint
```

### 5. Ejecutar las pruebas (independientemente en cada carpeta)

```bash
cd client && npm test
cd ../server && npm test
```

### 6. Arrancar cliente y servidor (dos terminales separadas)

Terminal 1 — servidor (puerto 3000):

```bash
cd server && npm run dev
```

Terminal 2 — cliente (puerto 5173):

```bash
cd client && npm run dev
```

## Enlaces
* [Tablero](https://github.com/users/ccarjim2909/projects/7)  
* [Contrato](https://github.com/ccarjim2909/Montad-vuestro-estudio/blob/develop/docs/CONTRATO.md)  
* [Propuesta](https://github.com/ccarjim2909/Montad-vuestro-estudio/blob/develop/docs/PROPUESTA.md)

------
------

# Requisitos Adicionales de la Asignatura de Proyecto

## Despliegue y Producción
Próximamente

## Capturas de Pantalla de la Aplicación
Próximamente

## Guía de Instalación para Desarrollo Local

Sigue estos pasos para poner el proyecto en marcha en tu máquina local.

### Prerrequisitos
- Node.js y npm instalados.
- Acceso a una base de datos MongoDB.

### 1. Clonar el repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
cd Futlobby
```

### 2. Copiar el archivo de variables de entorno del servidor

```bash
cp server/.env.example server/.env
```

Edita `server/.env` y define al menos `MONGODB_URI` con la cadena de conexión de tu MongoDB.

### 3. Instalar dependencias (independientemente en cada carpeta)

```bash
cd client && npm ci
cd ../server && npm ci
```

### 4. Ejecutar el linter (independientemente en cada carpeta)

```bash
cd client && npm run lint
cd ../server && npm run lint
```

### 5. Ejecutar las pruebas (independientemente en cada carpeta)

```bash
cd client && npm test
cd ../server && npm test
```

### 6. Arrancar cliente y servidor (dos terminales separadas)

Terminal 1 — servidor (puerto 3000):

```bash
cd server && npm run dev
```

Terminal 2 — cliente (puerto 5173):

```bash
cd client && npm run dev
```

## Documentación del Proyecto
Próximamente
