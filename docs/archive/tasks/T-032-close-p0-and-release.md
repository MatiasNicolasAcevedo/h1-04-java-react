# T-032 · Close phase P0 and release v0.1.0
- Estado: Hecha · Prioridad: P0 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P0 Estabilizar
- Rama: `claude/…` (asignada por la nube) · Depende de: T-031 · Spec/ADR: [ROADMAP](../../ROADMAP.md) P0
- Revisa: 🧠 modelo de frontera (sub-agente, a pedido del dueño)

## Por qué
Las 3 iteraciones de P0 están en `main`, pero nadie comprobó el criterio de salida completo, y la cola quedó vacía: quien vuelva no sabría por dónde seguir.

## Alcance
- Incluye: comprobar el criterio de salida, documentos al día, refinar las primeras tareas de P1 y publicar `v0.1.0`.
- **No incluye:** código, y T-011, que es del dueño.

## Criterio de salida de P0, comprobado sobre `9335cb9` (2026-12-23)
- [x] **README desde cero:** pasos 1 y 3 a 7 en un clon nuevo; login de los 3 roles desde la pantalla, en escritorio y celular (8 de 8). La opción A (contenedores) no se repitió: se probó en T-020.
- [x] **Gate y CI:** `verify.sh` pasa (409 tests del back; lint, tests y build del front), `e2e.sh` pasa y el CI de `main` está en verde (`verify` y `e2e`).
- [x] **Seguridad 🔴:** registro de admin (T-008), contraseñas del seed (T-008, T-023) y permisos por rol (T-009).
- [x] **Infraestructura de tests** con umbral: back 24 %, front 4 %; E2E con Playwright.
- [x] **Flujos 1, 2 y 7** con tests: ver `docs/TESTING.md` §6.
- [ ] **Protección de `main`** (T-011): pendiente del 👤 dueño. `main` pide 1 aprobación, pero no exige los checks ni *squash*, y no obliga a los administradores.

Además, contra la app real y por API: alta de doctor y paciente, pedir turno (repetido: 409; para otro paciente: 403), turnos del doctor, ficha propia y ajena (403), tratamiento y receta. La revisión del PR encontró una falla menor, que quedó en el backlog: pedir un tratamiento que no existe responde 500 en lugar de 404.

## Sin verificar
Windows y macOS; envío real de emails y subida a Cloudinary (piden credenciales); dictado por voz; una publicación en un servidor.

## Resultado
- PR: [#32](https://github.com/MatiasNicolasAcevedo/h1-04-java-react/pull/32) · Qué cambió: solo docs · Tests agregados: ninguno · Pendientes → T-011 (dueño), T-033, T-034, T-035
- **Reemplazado por [T-057](T-057-final-closure-review.md):** la versión nunca se publicó y ahora incluye todo hasta ese PR. Lo que se había previsto: la versión se publica sobre el commit de este PR en `main`, según `CONTRIBUTING.md` §7.
