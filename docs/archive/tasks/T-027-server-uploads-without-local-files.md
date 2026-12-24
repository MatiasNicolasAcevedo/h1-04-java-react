# T-027 · Send uploaded images to Cloudinary without creating local files
- Estado: Hecha · Prioridad: P0 · Esfuerzo: S · Ejecuta: 🧠 modelo de frontera
- Fase: P0 Estabilizar
- Rama: `fix/T-027-uploads-without-local-files` (en la nube: `claude/…`) · Depende de: T-009 · Spec/ADR: —
- Revisa: 🧠 modelo de frontera (sesión nueva o sub-agente) + 👤 dueño

## Por qué
🔴 Al subir una imagen, `CloudinaryHelper` creaba un archivo intermedio en el servidor y confiaba en el nombre que venía en el pedido. Además, si Cloudinary fallaba, ese archivo no se borraba. Encontrado en la revisión de T-017.

## Objetivo
Subir una imagen no crea, modifica ni borra archivos del servidor, sin importar el nombre que traiga ni si Cloudinary responde.

## Alcance
- Incluye: `CloudinaryHelper.upload`; buscar el mismo patrón en el resto del back.
- **No incluye:** validar tipo o tamaño de las imágenes, ni cambiar los mensajes de error de la subida (backlog).

## Leer antes
- `server/src/main/java/io/justina/server/helpers/CloudinaryHelper.java` · `ImageHelper.java`

## Archivos previstos
- modificar: `CloudinaryHelper.java`
- crear: `server/src/test/java/io/justina/server/helpers/CloudinaryHelperTest.java`

## Tests
- `CloudinaryHelperTest`: envía el contenido y la carpeta de siempre, no toca archivos locales y no deja nada si Cloudinary falla.

## Criterios de aceptación
- [x] Los tests fallan antes del cambio y pasan después; `./scripts/verify.sh` verde.
- [x] Con un pedido HTTP a la app en local (Cloudinary simulado), los archivos del servidor quedan intactos y la respuesta sigue siendo 200.
- [x] No queda otro lugar del back que use el nombre del archivo recibido.

## Notas de implementación
- La biblioteca de Cloudinary acepta los bytes, así que no hace falta un archivo temporal: no hay nombre que elegir ni nada que borrar. El contenido ya se cargaba entero en memoria antes, así que el consumo no sube.
- Comparado contra un servidor local, el pedido a Cloudinary lleva los mismos parámetros. Solo cambia el nombre informado, que ahora es siempre `file`; el back solo usa la URL de la respuesta. No se probó contra el servicio real de Cloudinary.
- `uploadPatientFile` guarda los bytes en la base y no usa el nombre. No hay otra escritura a disco en el back.

## Resultado
- PR: #25 · Qué cambió: `CloudinaryHelper` · Tests agregados: `CloudinaryHelperTest` (3) · Pendientes → validación de las imágenes y mensajes de error de la subida, en el backlog
