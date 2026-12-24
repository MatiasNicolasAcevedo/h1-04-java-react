# T-048 · Same look for the screens of the doctor
- Estado: Hecha · Prioridad: P1 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera
- Fase: P1 Actualizar
- Rama: `claude/project-thread-4kq9ot` (asignada por la nube) · Depende de: T-047 · Spec/ADR: [guía de diseño](../../DESIGN.md)
- Revisa: 🧠 sub-agente

## Por qué
Cada pantalla del doctor tenía sus propios botones, tarjetas y campos, varias opciones no hacían nada, y «Trasplante» mostraba pacientes inventados sin decirlo.

## Objetivo
Las pantallas del doctor usan las mismas piezas, y se nota qué funciona y qué no.

## Alcance
- Incluye: piezas compartidas (`Button`, `Tile`, `PersonCard`, campos, avisos, `SampleDataNotice`) · ficha, consulta, cierre, receta, estudios, trasplante y ajustes · los ajustes del paciente, que son la misma pantalla.
- **No incluye:** turnos y lista de pacientes (T-046) · resto de las pantallas del paciente · administración · datos reales para trasplante.

## Leer antes
- `client/src/helpers/atoms/`, `client/src/Components/Doctor/`

## Tests
- `transplantPages.test.jsx`, `AccountSettings.test.jsx`, `sucessModal.test.jsx`, y los existentes del doctor con los textos corregidos.

## Criterios de aceptación
- [x] Botones, tarjetas, campos y avisos iguales en todas las pantallas del alcance.
- [x] Lo que todavía no existe dice «Próximamente» y no se puede tocar.
- [x] Las pantallas de trasplante avisan que los datos son de ejemplo, y una dirección inexistente vuelve a la lista.
- [x] Los avisos sobre la pantalla se cierran con un botón, no solo tocando afuera.
- [x] `./scripts/verify.sh` y `./scripts/e2e.sh` pasan. Capturas en 375 y 1280 px.

## Notas de implementación
- «Trasplante cruzado» en la ficha usaba el id del paciente real como posición en la lista de ejemplo: abría los datos de otra persona. Ahora dice «Próximamente», y se quitaron de la ficha médica de ejemplo las recomendaciones, que eran las mismas para todos.
- Un paciente sin foto (id mayor a 5) mostraba una imagen rota: ahora sale la figura neutra. En ajustes, el paciente ve la misma foto que ve su doctor.
- Las notificaciones de ajustes eran interruptores que no guardaban nada: se reemplazaron por «Próximamente».
- Los íconos de `Alert` no se veían (dependían de un script que la app no carga).

## Resultado
- PR: [PR #48](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/48) · Qué cambió: las pantallas del doctor comparten piezas y textos · Tests: 16 más en el front · Pendientes: pantallas del paciente y administración
