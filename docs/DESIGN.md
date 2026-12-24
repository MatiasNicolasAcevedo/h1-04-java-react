# Guía de diseño del front

Para que las pantallas nuevas se vean y se usen igual que las demás. La identidad (logo, corazón, celeste de fondo y los colores de cada área) es la del diseño original del equipo.

## Marco
- Toda pantalla con sesión va dentro de `PatientLayout`, `DoctorLayout` o `AdminLayout` (`client/src/Components/Layout/`). Los tres usan `AppLayout`: menú lateral desde 768 px; en el celular, barra arriba (logo y salir) y secciones abajo.
- Una pantalla nueva se agrega a `paths` de su sección, para que el menú marque dónde está la persona.
- Y al manual: su dirección va en `screens` del capítulo que la explica (`client/src/Components/Manual/content/`), que es el que abre «Ayuda» desde ahí. Un test avisa si falta. Cómo se actualiza: [T-075](archive/tasks/T-075-user-manual.md#cómo-se-actualiza).
- El marco ya pone ancho y márgenes: las pantallas no usan `100vw`, `h-screen` ni su propio margen exterior.
- Título y botón para volver: `PageHeader` (`DoctorHeader` y `PatientHeader` son el mismo componente).
- Avisos sobre la pantalla: `Dialog` (`client/src/helpers/atoms/`), que maneja el foco y se cierra con Escape.

## Colores (`client/tailwind.config.js`)
| Uso | Clase |
|---|---|
| Botón principal, enlaces, opción elegida | `brand` (texto blanco encima) |
| Texto sobre celeste, y al pasar el mouse | `brand-dark` |
| Fondo de lo elegido o destacado | `brand-soft` |
| Texto común / secundario | `gray-800` / `gray-600` |
| Bordes | `gray-200`, `gray-300` en campos |
| Error o borrar | `red-700` |

El texto cumple el contraste AA (4,5:1). Los colores claros de cada área (coral, verde agua, violeta, naranja) son para fondos e íconos, no para texto chico.

## Formas
- Esquinas de 10 px (`rounded-[10px]`), tarjetas blancas con borde gris claro.
- Lo que se toca mide al menos 40 px y es un `<button>` o un `<a>`, con nombre accesible; el foco del teclado se ve siempre.
- Íconos de `react-icons/fi`: vienen con la app y no dependen de internet.

## Piezas (`client/src/helpers/atoms/`)
| Para | Pieza |
|---|---|
| Acción principal (una por pantalla), secundaria o enlace | `Button` con `variant` |
| Acceso a una sección | `Tile`, con el color del área en `tone` |
| Persona en una lista | `PersonCard` |
| Paciente del que trata la pantalla (doctor) | `Components/Doctor/PatientBanner` |
| Campos | `InputComponent`, `SelectComponent`, `FieldError`; para otros, `fieldStyle.js` |
| Mensaje en la pantalla / encima de ella | `Alert` / `SucessModal`, que usa `Dialog` |

## Textos
- Español rioplatense, con tildes y sin mayúsculas sostenidas: «Cerrar sesión», «Historia clínica», «Trasplante».
- Una pantalla nunca dice que hizo algo que no hizo: si algo todavía no existe, no se muestra.
- Todo listado tiene sus tres estados: cargando (`Spinner`), vacío (qué significa) y error (`Alert`, con qué hacer).

## Páginas públicas (landing, `/download` y el encabezado de `/manual`)
- Tienen marca propia, la de la landing original: durazno de fondo, violeta en los botones, y coral, verde agua y violeta para cada rol. Son los colores `landing` de `client/tailwind.config.js`, oscurecidos donde llevan texto. Los títulos usan Josefin Sans (`font-display`), que viene con la app.
- Piezas en `client/src/Components/Landing/`: `SiteHeader`, `FooterLanding`, `PublicButton`, `ExternalLink` y `DeviceFrame` (celular y notebook).
- Las pantallas que se muestran son reales. Si cambian, se sacan de nuevo con `e2e/landing-screens.mjs`.
- Prometen solo lo que la app hace hoy: sin testimonios, cifras ni descargas inventadas.
- Las imágenes van en WebP, con `width` y `height`, y `loading='lazy'` si no están en la primera pantalla.
