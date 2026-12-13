# Equipo 6

Vamos a desarrollar una aplicación de organización de equipos para jugadores casuales de fútbol.

## El problema
La dificultad para organizar partidos de fútbol de diferentes niveles de habilidad en los que participen jugadores no profesionales.

## El equipo

| Persona | GitHub | Rol técnico |
|---|---|---|
| Cristian Carrasco Jiménez | ccarjim2909 | Database Manager |
| Indalecio Domínguez Hita | indadominguez | Backend Manager |
| Jordi Antonio Vazquez | jvazlop | Despliegue |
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
git clone https://github.com/ccarjim2909/Futlobby.git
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
* [Ficha de seguimiento](docs/seguimiento.md)
* [Tablero](https://github.com/users/ccarjim2909/projects/7)
* [Decisiones técnicas](DECISIONES.md)
* [Propuesta](docs/PROPUESTA.md)
* [Contrato de equipo](docs/CONTRATO.md)

---

# Requisitos Adicionales de la Asignatura de Proyecto

## Despliegue y Producción
Todavía no hemos determinado la plataforma de despliegue, así que no hay despliegue en producción. De momento, el único entorno disponible es el local, siguiendo el apartado «Cómo arrancarlo» de arriba. Las opciones barajadas en la [viabilidad técnica](docs/propuesta/02-viabilidad-tecnica.md) son Vercel o Netlify para el frontend, Render para el backend y MongoDB Atlas para la base de datos, pero ninguna está decidida ni contratada.

## Capturas de Pantalla de la Aplicación
* [Captura de la prueba de registro](src/img/testregistro.png): registro completado en `localhost:5173`, respuesta 201 de la API y usuario guardado en MongoDB.

Las funciones implementadas hasta el momento son la base del proyecto, el registro de usuarios y el inicio y cierre de sesión.

## Guía de Instalación para Desarrollo Local
Sigue el apartado «Cómo arrancarlo» de arriba, que describe en un solo sitio la instalación, el linter, las pruebas y el arranque del cliente y el servidor.

## Documentación del Proyecto
* [Ficha de seguimiento](docs/seguimiento.md)
* [Decisiones técnicas](DECISIONES.md)
* [Propuesta](docs/PROPUESTA.md)
* [Contrato de equipo](docs/CONTRATO.md)
* [El problema](docs/propuesta/01-problema.md)
* [Viabilidad técnica](docs/propuesta/02-viabilidad-tecnica.md)
* [Objetivos y alcance](docs/propuesta/03-objetivos-y-alcance.md)
* [Recursos](docs/propuesta/04-recursos.md)
* [Mapa de datos](docs/mapa-datos.md)
* [Presupuesto](docs/presupuesto.md)
* [Financiación](docs/financiaci%C3%B3n.md)
* [Legislación](docs/legislaci%C3%B3n.md)
