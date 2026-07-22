# CLAUDE.md

Este archivo brinda orientación a Claude Code (claude.ai/code) al trabajar con código en este repositorio.

## Idioma

Código (nombres de variables/funciones, comentarios, mensajes de commit) siempre en inglés. Respuestas conversacionales en el chat/terminal siempre en español.

## Qué es esto

"Turbo CENS Ultra Pro" — una extensión de Chrome Manifest V3 (`manifest.json`) que automatiza la carga repetitiva de datos en un sistema web específico de gestión escolar (registros académicos CENS/Plan FINES — formulario en español con campos como "Establecimiento", "Textual", "Correspondencia", años lectivos). No hay paso de build, ni gestor de paquetes, ni suite de tests — son tres archivos planos que Chrome carga directamente.

## Cómo ejecutar / probar cambios

No existe comando de build ni de test por CLI. Para probar cambios:
1. Abrir `chrome://extensions`, activar el Modo de desarrollador, "Cargar sin empaquetar" apuntando a este directorio (o "Recargar" después de editar).
2. Abrir la página web objetivo, hacer clic en el ícono de la extensión para abrir `popup.html`, y ejecutar un flujo.
3. Para depurar `popup.js` usar las DevTools del propio popup (clic derecho sobre el popup → Inspeccionar); para depurar la función inyectada `motorTurbo` usar la consola de DevTools de la página objetivo (corre en el "MAIN world" de la página, no en el contexto de la extensión).

## Arquitectura

- **`popup.html` / `popup.js`** — la interfaz. Un único popup con un menú principal y tres paneles `.section` ocultos (`sec-corres`, `sec-anio`, `sec-estab`) que se alternan con `showSection`/`showMain`. El botón "APLICAR" de cada sección lee los valores de sus `<select>` y envía un único `chrome.runtime.sendMessage({ accion: "GATILLAR", data: {...} })` al service worker. `diccAnios` y `diccMeses` en `popup.js` mapean años/meses legibles a los IDs numéricos internos del sitio objetivo — **son valores hardcodeados específicos del sitio que hay que extender a mano cada año** (ej. agregar una entrada `"2027": "..."`).
- **`background.js`** — el service worker de MV3. Escucha el mensaje `GATILLAR` y usa `chrome.scripting.executeScript` para inyectar `motorTurbo(config)` en la pestaña activa dentro del `MAIN world` de la página (para poder llamar a las funciones propias de la página, ej. `window.nuevoEstablecimiento`, `window.guardarEstab`, `window.nuevaNota`). `motorTurbo` es una única función que contiene tres flujos async independientes, según `config.modo`:
  - `CORRESPONDENCIA`: completa en masa los checkboxes de "Textual"/condición/año/mes y adjunta un establecimiento "DISP" para cada fila hasta `config.limite`.
  - `SOLO_ANIO`: setea el `<select>` de año en cada fila que matchea `tr.${config.clase}`.
  - `SOLO_ESTAB`: aplica un establecimiento (ESTE/OTRO/DISP) a cada fila que matchea, usando el helper compartido `cargarEstablecimiento`.
  
  Los tres flujos funcionan simulando interacción de usuario sobre el DOM de la página objetivo: seteando `.value`, llamando `.click()`, y disparando eventos sintéticos `change`/`focus`/`input` para que el framework reactivo propio de la página detecte el cambio, y luego invocando las funciones globales de guardado/nota de la página (`window.guardarEstab`, `window.nuevaNota`) para persistir cada fila. El tiempo entre pasos se controla con llamados hardcodeados a `await wait(ms)` ajustados a la latencia real de respuesta del sitio objetivo — si los flujos empiezan a fallar de forma intermitente después de una actualización del sitio, sospechar primero de IDs de DOM que cambiaron, o de tiempos de espera insuficientes antes del `wait()` correspondiente.

## Convenciones específicas de este código

- Los IDs en la página objetivo siguen un patrón `prefijo + idDeFila` (ej. `inputEstablecimiento{id}`, `checkTextual{id}`, `inputCondicion{id}`) — la identidad de la fila es el sufijo numérico/string extraído del id del elemento, no un atributo `data-*` separado.
- Los objetos de configuración que viajan por `sendMessage` → argumentos de `executeScript` son la única interfaz entre `popup.js` y `background.js`; no hay estado compartido ni otro mensaje más allá de esta única acción `GATILLAR`.
