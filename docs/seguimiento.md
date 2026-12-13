# Ficha de seguimiento · Futlobby

Última actualización: 13 de diciembre de 2026.
Corte de evaluación: 16 de diciembre de 2026.

## Resumen

Futlobby permite a jugadores sin grupo habitual y a organizadores crear partidos públicos de fútbol, consultarlos e inscribirse pagando la parte correspondiente. El MVP se limita al registro e inicio de sesión, la creación de partidos con la pista reservada externamente, la búsqueda de partidos, la inscripción y el pago simulado con pasarela. Quedan fuera por ahora la reserva de pistas dentro de la aplicación y el *matchmaking* con inteligencia artificial.

Los Sprints 1 y 2 están completados: base del proyecto, registro de usuarios (#127) e inicio y cierre de sesión (#128). El Sprint 3 estuvo bloqueado por la caída de Langfuse del sábado 12, ya resuelta esa noche según el equipo, y también estuvo bloqueado durante la tarde del domingo 13 por los partidos de fútbol; a 13 de diciembre todavía no consta iniciado en GitHub.

## Calendario

Calendario del equipo según la wiki del proyecto:

| Sprint | Fechas |
|---|---|
| 1 | vie 27/11 → mar 1/12 |
| 2 | mié 2/12 → mar 8/12 |
| 3 | mié 9/12 → mar 15/12 |
| 4 | mié 16/12 → jue 7/1 (vacaciones de Navidad) |
| 5 | vie 8/1 → jue 14/1 |
| 6 | vie 15/1 → jue 21/1 |
| 7 | vie 22/1 → jue 28/1 |
| 8 | vie 29/1 → jue 4/2 |
| 9 | vie 5/2 → jue 11/2 |
| Defensa final | vie 12/2 |

El presupuesto ya está alineado con este calendario en fechas y en la media de 2 a 4 horas por persona según *issue*. Pendiente: alinear las iteraciones de GitHub Projects con la wiki y recalcular los costes en euros.

## Sprint actual

Sprint 3 (mié 9/12 → mar 15/12), bloqueado el sábado por la noche y el domingo por la tarde, y sin iniciar en GitHub:

- #129 Crear partidos como organizador.
- #130 Asociar un polideportivo a un partido.
- #131 Consultar los partidos creados por el usuario.

Queda pendiente formalizar el objetivo del sprint en el tablero.

## Bloqueo registrado y desbloqueo

El Sprint 3 no se pudo iniciar mientras el registro del uso de IA en Langfuse no estuvo disponible. Langfuse estuvo caído el sábado 12 de diciembre de 18:00 a 23:00 y, según el equipo, quedó desbloqueado esa noche. El domingo 13 por la tarde también estuvo bloqueado por los partidos de fútbol. A 13 de diciembre, las issues #129, #130 y #131 siguen abiertas y en estado *TO DO* en el Proyecto #7, sin comentarios desde el 11/12; la #130 se actualizó el 13/12 con el registro de polideportivos y el control de duplicados, sin que el trabajo esté iniciado. Queda pendiente reflejar el bloqueo, el desbloqueo y el inicio real en el tablero.

## Estado según el corte del 16 de diciembre

1. **Definición:** documentada en `docs/PROPUESTA.md` y `docs/propuesta/01-problema.md`. El modelo canónico elegido el 13/12 es el de `docs/mapa-datos.md`; quedan pendientes de alinear las tablas antiguas de `02-viabilidad-tecnica.md`.
2. **Planificación:** calendario de la wiki de 9 sprints. El presupuesto ya está alineado en fechas y horas; pendiente alinear GitHub Projects y recalcular costes.
3. **Backlog:** historias con criterios de aceptación y caso de error en GitHub (#127-#153). El Sprint 4 todavía no tiene responsables asignados.
4. **Seguimiento:** esta ficha recoge el estado; falta reflejar en el tablero el bloqueo y desbloqueo del Sprint 3 y asignar responsables al Sprint 4.
5. **Decisiones:** registradas en `DECISIONES.md`, incluidas las del 13/12: modelo de datos, alcance fuera por ahora, plataforma de despliegue no decidida, Stripe en pruebas, financiación *bootstrapping* si es posible y calendario de la wiki.
6. **Revisión de resultados:** comprobado el 13/12 que pasan 23 tests del cliente y 21 del servidor y que el lint pasa en cliente y servidor, con CI en verde el 11/12. Los objetivos SMART de crear y unirse a un partido quedan pendientes de medir cuando esas funciones existan.
7. **Viabilidad:** MongoDB está decidido como parte del stack MERN; la plataforma de despliegue no. Los costes están en `docs/presupuesto.md`, pendientes de recalcular por falta de registro fiable de horas; la financiación y los riesgos, en `docs/financiación.md` y la propuesta; la legislación, en `docs/legislación.md` con tabla de estado y validación de abogado real pendiente.
8. **Trabajo en equipo:** roles en el README y en `docs/propuesta/04-recursos.md`. La aportación pasada es comprobable en commits, PRs e issues; falta asignar el backlog del Sprint 4.

## Próximos pasos

1. Reflejar en el tablero el bloqueo y el desbloqueo de Langfuse y registrar el inicio real del Sprint 3.
2. Actualizar el estado de #129-#131, formalizar los objetivos de sprint y asignar #132-#135.
3. Alinear las iteraciones de GitHub Projects con la wiki y las tablas de `02-viabilidad-tecnica.md` con `mapa-datos.md`.
4. Recalcular los costes cuando el registro de horas sea fiable y completar la documentación económica final al cerrar el proyecto.
