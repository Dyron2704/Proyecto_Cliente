# SanviPop

Cliente multipágina en TypeScript y Vite. La API local de SanviPop se configura en `src/constants.ts`.

## Organización

- Cada página HTML carga su módulo TypeScript desde `src`. Registra las nuevas páginas en `vite.config.js` cuando deban incluirse en la compilación.
- Coloca las clases de servicio en `src/classes` y los tipos de datos en `src/interfaces`. Consulta el contrato de la API y reutiliza los tipos que coincidan con la respuesta.
- Usa la clase `Http` para las peticiones. Indica el tipo de respuesta y, en POST y PUT, el tipo de los datos enviados. El servicio se ocupa de la petición y el módulo de página modifica el DOM.

## Páginas y formularios

- En páginas privadas, utiliza `canOpenPage(true)` antes de cargar datos. Las páginas de acceso y registro utilizan `canOpenPage(false)`. La función compartida conecta el cierre de sesión.
- Usa selectores tipados para acceder a campos, imágenes y enlaces. Para listas con tarjetas repetidas, clona el contenido de un elemento `template` y rellena sus campos con `textContent` y las propiedades correspondientes.
- Usa `addEventListener` para eventos del DOM. En formularios, llama a `preventDefault()` al principio del evento `submit` y reutiliza la validación HTML.
- Muestra los errores de petición al usuario. Si una lista puede estar vacía, muestra un mensaje que lo indique.

## Comprobaciones

- Ejecuta `npm start` para iniciar Vite después de formatear y pasar ESLint.
- Antes de entregar cambios, ejecuta `npm test` y `npm run build`. Comprueba en el navegador el flujo que has cambiado con la API en marcha.
