# Informe de consultas a la colección Partido

Este documento recopila las consultas más habituales sobre la colección `Partido` de MongoDB usando Mongoose, con ejemplos listos para usar en el backend de Futlobby.

## 1. Modelo Partido (resumen)

Definido en `server/src/models/Partido.js`. Campos relevantes para consultas:

| Campo | Tipo | Notas |
|---|---|---|
| `_id` | ObjectId | Identificador único |
| `título` | String | Título del partido |
| `fecha` | Date | Fecha del partido |
| `hora` | String | Hora de inicio en formato `HH:mm` |
| `modalidad` | String | Enum: `'F5'`, `'F7'`, `'F11'` |
| `precio` | Number | Precio total en euros |
| `maximoJugadores` | Number | Plazas totales |
| `organizador` | ObjectId | Ref a `User` (quien creó el partido) |
| `createdAt` / `updatedAt` | Date | Timestamps automáticos de Mongoose |

## 2. Consultar partidos creados por un organizador

Esta es la consulta usada en la ruta `GET /api/partidos` (Sprint 3). Filtra estrictamente por el `organizador` autentificado para evitar que un usuario vea partidos de otro.

```javascript
import Partido from '../models/Partido.js';

// partidos del usuario con id = req.user.id, ordenados por fecha más próxima primero
const partidos = await Partido.find({ organizador: req.user.id })
  .populate('organizador', 'name email')
  .sort({ fecha: 1, hora: 1 });
```

**Resultado:** array de documentos donde `organizador` es un objeto `{ _id, name, email }` en lugar de solo el `ObjectId`.

## 3. Consultar partidos públicos disponibles

Para que cualquier usuario autenticado vea partidos a los que podría inscribirse, se filtra por partidos que aún no están completos y que no pertenecen al propio usuario (opcional).

```javascript
// partidos abiertos (estado 'abierta') con plazas disponibles, ordenados por fecha
const partidosDisponibles = await Partido.find({
  estado: 'abierta',
})
  .populate('organizador', 'name email')
  .sort({ fecha: 1, hora: 1 });
```

Si se quiere excluir los partidos que el propio usuario creó:

```javascript
const partidosDisponibles = await Partido.find({
  estado: 'abierta',
  organizador: { $ne: req.user.id }, // no son del usuario autenticado
})
  .populate('organizador', 'name email')
  .sort({ fecha: 1, hora: 1 });
```

> **Nota:** El campo `estado` (`'abierta'`, `'completa'`, `'cancelada'`) no existe en el modelo actual de `Partido.js`. Si se necesita este filtro, hay que añadirlo al esquema primero.

## 4. Consultar un partido por su ID

```javascript
const partido = await Partido.findById(partidoId).populate('organizador', 'name email');
if (!partido) {
  // partido no encontrado (404)
}
```

## 5. Filtrar por modalidad

```javascript
// solo partidos de fútbol 7
const partidosF7 = await Partido.find({ modalidad: 'F7' })
  .populate('organizador', 'name email')
  .sort({ fecha: 1, hora: 1 });
```

## 6. Filtrar por rango de fechas

```javascript
const inicio = new Date('2026-12-01');
const fin = new Date('2026-12-31');

const partidosMes = await Partido.find({
  fecha: { $gte: inicio, $lte: fin },
})
  .populate('organizador', 'name email')
  .sort({ fecha: 1, hora: 1 });
```

## 7. Filtrar por plazas disponibles

Mongoose no almacena directamente las plazas ocupadas a menos que se implemente un campo de contador o se cuenten las inscripciones. Opciones:

### Opción A: campo `maximoJugadores` como límite estático
Si solo se necesita conocer la capacidad total del partido:

```javascript
// partidos con capacidad para al menos 10 jugadores
const partidosGrandes = await Partido.find({ maximoJugadores: { $gte: 10 } })
  .populate('organizador', 'name email');
```

### Opción B: contar inscripciones asociadas
Cuando exista la colección `Inscripción`, se puede hacer un agregado para saber cuántas plazas quedan:

```javascript
import Inscripcion from '../models/Inscripcion.js';

const ocupadas = await Inscripcion.countDocuments({ partido: partidoId, estado: 'aceptado' });
const plazasLibres = partido.maximoJugadores - ocupadas;
```

## 8. Consultas con agregación (avanzado)

Ejemplo: contar cuántos partidos ha creado cada organizador.

```javascript
const estadistica = await Partido.aggregate([
  {
    $group: {
      _id: '$organizador',
      totalPartidos: { $sum: 1 },
    },
  },
  {
    $lookup: {
      from: 'users',
      localField: '_id',
      foreignField: '_id',
      as: 'organizador',
    },
  },
  {
    $unwind: '$organizador',
  },
  {
    $project: {
      nombre: '$organizador.name',
      email: '$organizador.email',
      totalPartidos: 1,
    },
  },
]);
```

## 9. Índices recomendados

Para que estas consultas sean eficientes a medida que crece la base de datos, conviene añadir índices en el esquema de `Partido`:

```javascript
// en partidoSchema
partidoSchema.index({ organizador: 1 });      // para "mis partidos"
partidoSchema.index({ fecha: 1 });            // para filtrado por rango de fechas
partidoSchema.index({ modalidad: 1 });        // para filtrado por modalidad
partidoSchema.index({ estado: 1 });           // cuando se añada el campo estado
```

Si se añaden, hay que regenerar los índices en MongoDB o ejecutar `Partido.syncIndexes()` en desarrollo.

## 10. Errores comunes a evitar

| Error | Problema | Solución |
|---|---|---|
| `Partido.find({ organizador: req.user })` | Se pasa el objeto completo en lugar del ID | Usar `req.user.id` |
| `findById(id)` sin `populate` | `organizador` viene solo como `ObjectId` | Añadir `.populate('organizador', 'name email')` |
| No manejar `null` de `findById` | Se intenta acceder a propiedades de `null` | Comprobar `if (!partido)` antes de usarlo |
| Filtrar por `hora` como Date | `hora` es String (`HH:mm`), no Date | Filtrar por `fecha` (Date) y tratar `hora` por separado en el frontend |

## 11. Ejemplo completo de controlador

```javascript
import Partido from '../models/Partido.js';

export async function listarPartidos(req, res, next) {
  try {
    const partidos = await Partido.find({ organizador: req.user.id })
      .populate('organizador', 'name email')
      .sort({ fecha: 1, hora: 1 });

    return res.status(200).json({
      partidos: partidos.map((p) => ({
        id: p._id,
        título: p.título,
        fecha: p.fecha,
        hora: p.hora,
        modalidad: p.modalidad,
        precio: p.precio,
        maximoJugadores: p.maximoJugadores,
        organizador: p.organizador,
      })),
    });
  } catch (error) {
    return next(error);
  }
}
```

---

Este informe cubre las consultas principales necesarias para operar la colección Partido en Futlobby. Cuando se añadan nuevas colecciones (Inscripción, Pago, etc.), las consultas de partidos podrán ampliarse con `$lookup` y agregaciones más complejas.