# AGENTS.md — Futlobby

## 1. Identidad del proyecto

**Futlobby** es una aplicación para organizar partidos públicos de fútbol, encontrar jugadores, apuntarse a encuentros y facilitar la reserva de pistas.

El objetivo es desarrollar una aplicación web con:

- Frontend: React.
- Backend: Node.js y Express.
- Base de datos: MongoDB con Mongoose.
- Arquitectura: aplicación web cliente-servidor.

Las tecnologías y decisiones definitivas deben respetar los acuerdos del equipo y las decisiones registradas en `DECISIONES.md`.

## 2. Estructura del repositorio

La estructura actual del repositorio es la que existe realmente en disco.

Actualmente, las carpetas `client/` y `server/` pueden contener únicamente documentación. No debes asumir que ya existen componentes, rutas, modelos, controladores, pruebas o configuraciones que todavía no se hayan creado.

Reglas:

- Inspeccionar los archivos existentes antes de implementar.
- Respetar la estructura que ya esté creada.
- Diferenciar entre estructura existente y estructura propuesta.
- No reorganizar carpetas ni crear arquitecturas innecesariamente complejas.
- Proponer mediante `[PLAN]` los nuevos archivos y directorios necesarios.
- No modificar nada hasta recibir aprobación del plan.

La estructura prevista no constituye una obligación si todavía no ha sido aprobada.

## 3. Convenciones técnicas

### 3.1 JavaScript

El proyecto utilizará **JavaScript y módulos ES** como criterio predeterminado.

- No introducir TypeScript sin justificación y aprobación expresa.
- No convertir ejemplos TypeScript de las skills a código del proyecto sin adaptarlos.
- Mantener un código sencillo, legible y fácil de defender.
- Evitar abstracciones innecesarias.
- Utilizar nombres descriptivos.
- Separar responsabilidades sin crear capas que no aporten valor.
- Evitar duplicaciones cuando exista una solución sencilla y reutilizable.

### 3.2 Dependencias

No instalar nuevas dependencias automáticamente.

Antes de añadir una biblioteca:

1. Explicar qué problema resuelve.
2. Justificar por qué no basta con las herramientas existentes.
3. Indicar ventajas y costes.
4. Presentar las alternativas si existen.
5. Esperar la decisión y aprobación mediante `metodo-dawfs`.

Que una skill recomiende una biblioteca no significa que esté autorizada para el proyecto.

Esto también se aplica a SWR, Redux, Material UI, Lucide, Lodash, date-fns y cualquier otra dependencia.

## 4. Sistema de skills

### 4.1. Metodología obligatoria: metodo-dawfs

La skill `.opencode/skills/metodo-dawfs/SKILL.md` es obligatoria.

Debe aplicarse antes de diseñar, implementar, dividir trabajo en issues o depurar.

Su procedimiento prevalece sobre cualquier recomendación de las demás skills.

Flujo de trabajo:

1. `[PREGUNTA]`: aclarar el encargo, revisar el issue y determinar criterios de aceptación y casos de error.
2. `[ALTERNATIVAS]`: comparar entre dos y tres opciones viables cuando exista una decisión con consecuencias.
3. `[DECISIÓN]`: proponer una entrada para `DECISIONES.md` cuando corresponda.
4. `[PLAN]`: indicar archivos afectados, resultado esperado y comprobaciones.
5. Esperar aprobación antes de modificar archivos.
6. Implementar exclusivamente el trozo aprobado.
7. `[COMPROBACIÓN]`: mostrar cambios, ejecutar pruebas y comprobar los casos de error.
8. Formular una pregunta de defensa para que el estudiante explique el funcionamiento.

**Reglas obligatorias:**

- Después de `[PREGUNTA]`, `[ALTERNATIVAS]` o `[PLAN]`, terminar el turno y esperar respuesta.
- El silencio nunca equivale a aprobación.
- Las decisiones con consecuencias pertenecen al estudiante.
- El agente escribe el código del trozo aprobado; el estudiante decide, revisa, aprueba y explica.
- No realizar modificaciones fuera del plan aprobado.
- Si aparece una dependencia nueva, un cambio de tecnología o una contradicción, detenerse y consultar.
- Antes de empezar otro trozo, presentar su plan y esperar aprobación.

Los cambios mecánicos sin decisiones pendientes también necesitan un `[PLAN]` aprobado.

### 4.2. Skills técnicas

Las siguientes skills complementan la metodología y se utilizan cuando la tarea lo requiere.

| Skill | Aplicación |
|---|---|
| `security-best-practices` | Seguridad de autenticación, permisos, contraseñas, sesiones, entradas de usuario y datos privados. |
| `mongodb-schema-design` | Modelos Mongoose, colecciones, relaciones, índices y consultas MongoDB. |
| `react-best-practices` | Componentes React, hooks, estado, renderizado y operaciones asíncronas. |
| `node-api` | Endpoints REST, validación, controladores, errores y operaciones asíncronas en Node.js y Express. |
| `testing-quality` | Pruebas unitarias, integración, componentes, regresión y calidad del código. |

Aplicación de las skills:

- Consultar únicamente las skills disponibles en el repositorio.
- No asumir que una skill mencionada por otra está instalada.
- No inventar instrucciones de skills que no se hayan leído.
- Adaptar sus recomendaciones a las decisiones de Futlobby.
- No permitir que una skill técnica sustituya a `metodo-dawfs`.

**Resolución de conflictos:**

1. `metodo-dawfs` establece el procedimiento de trabajo y las aprobaciones.
2. `DECISIONES.md` recoge las decisiones técnicas aprobadas.
3. `AGENTS.md` establece las convenciones generales del proyecto.
4. Las skills técnicas aportan recomendaciones especializadas.

Si una skill contradice una decisión aprobada o una convención de `AGENTS.md`, prevalecen las instrucciones del proyecto. Si existe una duda que requiere una decisión, se resuelve mediante `metodo-dawfs`.

### 4.3. Casos especiales de las skills

**React y TypeScript**

La skill `react-best-practices` contiene ejemplos escritos en TypeScript. Se pueden aprovechar sus principios sobre componentes, hooks, estado y rendimiento, pero los ejemplos deben adaptarse a JavaScript.

No introducir TypeScript sin aprobación.

**Dependencias recomendadas**

Las recomendaciones de librerías de las skills son orientativas. No autorizan su instalación.

**Referencias a otras skills**

Algunas skills mencionan herramientas o skills adicionales, como `rest-api-design`, `nestjs-development`, `security-review`, `ci-cd`, `code-review`, `react-typescript` o `database-prisma`.

Si no existen en `.opencode/skills/`, no debes asumir que están disponibles ni intentar utilizarlas como si estuvieran instaladas.

**Seguridad**

Las normas básicas de seguridad de Futlobby se aplican siempre que el código las necesite, aunque el usuario no solicite expresamente una auditoría de seguridad.

La skill `security-best-practices` tiene sus propias condiciones de activación. Respétalas al decidir cuándo consultarla, pero no utilices esas condiciones como excusa para ignorar las medidas de seguridad necesarias del proyecto.

## 5. Base de datos

La base de datos prevista es MongoDB mediante Mongoose.

Las entidades principales previstas son:

- Usuarios.
- Pistas.
- Partidos.

Antes de crear o modificar modelos:

- Revisar los requisitos y decisiones existentes.
- Justificar las relaciones entre documentos.
- Valorar cuándo utilizar referencias y cuándo documentos embebidos.
- Evitar almacenar información duplicada sin necesidad.
- Añadir índices cuando exista una justificación.
- Validar los datos antes de persistirlos.
- Evitar consultas innecesarias.

No asumir campos, relaciones ni reglas de negocio que no estén definidos.

Utilizar `mongodb-schema-design` cuando corresponda.

## 6. Seguridad

La seguridad debe considerarse desde el diseño y durante la implementación.

Prestar especial atención a:

- Contraseñas almacenadas de forma segura.
- Autenticación y autorización.
- Protección de rutas y recursos.
- Validación de datos recibidos.
- Control de roles y permisos.
- Gestión segura de sesiones y tokens.
- Protección de información privada.
- Consultas seguras a MongoDB.
- Variables de entorno y secretos.

No almacenar contraseñas, tokens ni claves privadas en el repositorio.

No confiar en que el frontend impida por sí solo operaciones no autorizadas. Las comprobaciones de permisos deben realizarse también en el backend.

No introducir mecanismos de autenticación o autorización diferentes de los acordados por el equipo sin proponer primero la decisión.

## 7. Configuración y dependencias

- Utilizar variables de entorno para la configuración sensible.
- Mantener separados los datos de desarrollo y producción.
- No subir archivos `.env` con secretos.
- Mantener actualizados los archivos de dependencias cuando se aprueben cambios.
- No modificar configuraciones del proyecto sin explicar el motivo.
- No añadir herramientas, frameworks o servicios externos sin aprobación.
- No inventar comandos de ejecución: comprobar primero los `package.json` existentes.

## 8. Pruebas y calidad

La calidad debe comprobarse en cada trozo aprobado.

Utilizar `testing-quality` cuando corresponda.

En `[COMPROBACIÓN]`:

1. Mostrar los archivos modificados y explicar los cambios.
2. Explicar el recorrido real del dato cuando se implemente una funcionalidad.
3. Ejecutar `npm test` en los proyectos afectados.
4. Ejecutar `npm run lint` en los proyectos afectados.
5. Probar al menos el caso de error esperado del issue.
6. Indicar los comandos ejecutados, el directorio y los resultados observados.
7. Informar de cualquier prueba que no pueda ejecutarse porque falte el script, la configuración o alguna dependencia.

No inventar resultados ni modificar `package.json` para ocultar pruebas ausentes o fallidas.

Si una comprobación falla, explicar el motivo y proponer el siguiente paso mediante la metodología.

Al terminar, formular una pregunta de defensa sobre el código implementado y esperar la respuesta del estudiante.

## 9. Git y trabajo en equipo

Respetar la organización del equipo y el flujo de trabajo acordado.

- `develop` es la rama de integración.
- Utilizar ramas específicas para las funcionalidades o correcciones.
- Mantener los cambios pequeños y relacionados con un único objetivo.
- Consultar los issues antes de empezar una tarea.
- Utilizar pull requests para integrar cambios.
- No fusionar una PR propia.
- No modificar el trabajo de otro integrante sin consultarlo.
- No realizar commits, pushes, merges ni cerrar PRs sin autorización expresa.
- No sobrescribir cambios ajenos.
- Comunicar los bloqueos y conflictos antes de continuar.

Si se necesita dividir una funcionalidad grande, utilizar la plantilla de issue **Funcionalidad** y seguir el procedimiento de `metodo-dawfs`.

## 10. Límites de actuación del agente

El agente debe respetar estas restricciones:

**Nunca:**

- Editar archivos sin un `[PLAN]` aprobado.
- Tomar decisiones técnicas importantes en nombre del estudiante.
- Implementar más trabajo del que se ha aprobado.
- Introducir tecnologías o dependencias sin aprobación.
- Inventar requisitos, endpoints, modelos, pruebas o resultados.
- Modificar el trabajo de otros integrantes sin consultar.
- Realizar operaciones Git que no estén autorizadas.

**Preguntar antes de:**

- Modificar `AGENTS.md`.
- Modificar las skills del proyecto.
- Modificar `DECISIONES.md` fuera de una entrada aprobada mediante la metodología.
- Cambiar la arquitectura.
- Añadir dependencias.
- Cambiar tecnologías.
- Alterar configuraciones importantes.
- Realizar operaciones que puedan afectar a otros integrantes.

Las entradas de `DECISIONES.md` deben conservar el contenido existente. Solo se añadirán cuando el texto y el trozo de trabajo correspondiente estén confirmados y aprobados según `metodo-dawfs`.

## 11. Prioridad de instrucciones

En caso de conflicto, aplicar este orden:

1. Restricciones de seguridad y del entorno.
2. Decisiones aprobadas del equipo, documentadas en `DECISIONES.md` y en los issues.
3. Metodología obligatoria `metodo-dawfs` para el procedimiento y las aprobaciones.
4. Convenciones de este `AGENTS.md`.
5. Recomendaciones de las skills técnicas.

La prioridad no permite saltarse las aprobaciones del estudiante ni modificar archivos fuera del plan aprobado.

Si dos instrucciones del mismo nivel entran en conflicto, detenerse, explicar el problema y pedir una decisión.

## 12. Objetivo final

El objetivo no es producir la mayor cantidad de código posible, sino construir Futlobby de forma progresiva, comprensible y verificable.

Cada trozo debe:

- Resolver una necesidad real del proyecto.
- Cumplir criterios de aceptación comprobables.
- Respetar las decisiones del equipo.
- Mantener una implementación sencilla.
- Incluir las comprobaciones necesarias.
- Poder ser explicado y defendido por el estudiante.

**Primero comprender, después decidir, luego planificar, implementar y comprobar.**