# Mapa de datos – Futlobby

## 1. Objetivo

Definir las entidades principales de Futlobby, sus relaciones, cómo se almacenarán los datos y quién será el propietario de cada documento privado.

La aplicación utilizará MongoDB como base de datos, organizando la información en colecciones y utilizando referencias mediante ObjectId cuando sea necesario.

## 2. Entidades principales

| Entidad | Descripción |
|---|---|
| Usuario | Jugadores, organizadores y responsables de instalaciones. |
| Polideportivo | Instalaciones deportivas disponibles en la plataforma. |
| Pista | Espacios deportivos pertenecientes a un polideportivo. |
| Partido | Encuentros deportivos creados por los organizadores. |
| Inscripción | Participación de un usuario en un partido. |
| Pago | Operaciones económicas asociadas a las inscripciones. |

## 3. Relaciones entre entidades

- Un usuario puede organizar varios partidos.
- Un usuario puede inscribirse en varios partidos.
- Un polideportivo puede contener varias pistas.
- Una pista puede albergar diferentes partidos en distintos horarios.
- Un partido puede tener varias inscripciones.
- Una inscripción pertenece a un usuario y a un partido.
- Una inscripción puede tener asociados registros de pago.

## 4. Incrustar o enlazar datos

Se utilizarán referencias mediante ObjectId para relacionar las entidades principales.

| Relación | Decisión | Motivo |
|---|---|---|
| Usuario - Partido | Referencia | Un usuario puede organizar muchos partidos. |
| Usuario - Inscripción | Referencia | Un usuario puede participar en muchos partidos. |
| Polideportivo - Pista | Referencia | Permite gestionar las pistas independientemente. |
| Pista - Partido | Referencia | Una pista puede albergar muchos partidos. |
| Partido - Inscripción | Referencia | Las inscripciones se gestionan independientemente. |
| Inscripción - Pago | Referencia | Permite conservar el historial de operaciones. |

No se prevé incrustar las entidades principales unas dentro de otras. Los datos sencillos y exclusivos de una entidad podrán almacenarse dentro de su propio documento.

## 5. Propiedad de los datos

Los documentos privados deberán identificar al usuario propietario para controlar el acceso a la información.

| Entidad | Propietario |
|---|---|
| Usuario | El propio usuario. |
| Polideportivo | Usuario responsable de la instalación. |
| Pista | Responsable del polideportivo al que pertenece. |
| Partido | Usuario organizador. |
| Inscripción | Usuario inscrito. |
| Pago | Usuario que realiza el pago. |

Los datos públicos, como los partidos disponibles y la información general de las instalaciones, podrán consultarse sin ser propietarios de ellos, respetando siempre los permisos correspondientes.

## 6. Diagrama de relaciones

```mermaid
erDiagram
    USUARIO ||--o{ PARTIDO : organiza
    USUARIO ||--o{ INSCRIPCION : realiza
    USUARIO ||--o{ POLIDEPORTIVO : gestiona
    POLIDEPORTIVO ||--o{ PISTA : contiene
    PISTA ||--o{ PARTIDO : alberga
    PARTIDO ||--o{ INSCRIPCION : recibe
    INSCRIPCION ||--o{ PAGO : genera
    USUARIO ||--o{ PAGO : realiza
```

## 7. Registro de polideportivos al crear un partido

Al crear un partido, el organizador selecciona un polideportivo de los disponibles. Si no aparece ninguno, el formulario permite registrar uno nuevo con tres datos: nombre, dirección y ciudad. Así, los propios usuarios completan el catálogo de polideportivos y el equipo no tiene que introducirlos manualmente. El partido guarda una referencia al polideportivo seleccionado, sin duplicar sus datos en cada partido.

Para evitar duplicados por mayúsculas y minúsculas, el código normaliza el nombre a minúsculas antes de guardarlo. Si ya existe un polideportivo con ese nombre normalizado, el registro se rechaza y se muestra el mensaje: «Ya existe este polideportivo».
