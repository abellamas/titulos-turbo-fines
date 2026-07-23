# CLAUDE.md

Este archivo brinda orientación a Claude Code (claude.ai/code) al trabajar con código en este repositorio.

## Idioma

Código (nombres de variables/funciones, comentarios, mensajes de commit) siempre en inglés. Respuestas conversacionales en el chat/terminal siempre en español.

## Qué es esto

**"Titulos Turbo Fines"** (v3.x) — una extensión de Chrome Manifest V3 que automatiza la carga repetitiva de datos en el Sistema Provincial de Títulos de la Dirección General de Cultura y Educación de la Provincia de Buenos Aires (`https://misaplicaciones5.abc.gob.ar/SistemaProvincialTitulos/...`), usado para certificar títulos CENS/Plan FINES. No hay paso de build, ni gestor de paquetes, ni suite de tests — son archivos planos que Chrome carga directamente (`manifest.json`, `popup.html`, `popup.js`, `background.js`, más un par de `.json` de datos e `icon.png`).

La UI vive en un **side panel** (`chrome.sidePanel`), no en un popup que se cierra — queda fijo abierto al costado del navegador mientras se trabaja.

## Cómo ejecutar / probar cambios

No existe comando de build ni de test por CLI.

- **Recargar la extensión tras editar código**: usar el comando `/reload-extension` (`.claude/commands/reload-extension.md`) — dispara el atajo de teclado `Ctrl+Shift+U` que hace que la propia extensión se recargue (`chrome.commands` + `chrome.runtime.reload()` en `background.js`). Esto existe porque las tools de automatización de browser **no pueden interactuar con `chrome://extensions`** (está bloqueado explícitamente), así que no se puede clickear "Recargar" ahí de forma programática.
  - **Excepción**: si el cambio toca `manifest.json` (permisos, `host_permissions`, íconos, etc.), Chrome exige un reload manual una vez en `chrome://extensions` para aceptar el cambio de permisos — el atajo de teclado no alcanza para eso.
- **Cargar por primera vez en una máquina nueva**: `chrome://extensions` → Modo desarrollador → "Cargar sin empaquetar" apuntando a este directorio. Es un paso manual único por máquina (picker de carpeta nativo del SO, no automatizable).
- Para depurar `popup.js` (el side panel): clic derecho dentro del panel → Inspeccionar. Para depurar la función inyectada `motorTurbo`: consola de DevTools de la página objetivo (corre en el "MAIN world" de la página, no en el contexto de la extensión). Para depurar `background.js`: `chrome://extensions` → "service worker" (Inspeccionar vistas).

## Arquitectura

- **`popup.html` / `popup.js`** — la interfaz del side panel. Un menú principal y seis paneles `.section` ocultos que se alternan con `showSection`/`showMain`. Cada sección tiene un botón "Aplicar"/"Calcular"/"Detectar" que arma un `chrome.runtime.sendMessage({ accion: "GATILLAR", data: {...} })` al service worker. `diccAnios`/`diccMeses`/`mesNumeroAValue` mapean años/meses legibles a los IDs numéricos internos del sitio objetivo — **son valores hardcodeados específicos del sitio que hay que extender a mano cada año** (ej. agregar `"2027": "..."` a `diccAnios`).
- **`background.js`** — el service worker de MV3. Escucha `GATILLAR`, opcionalmente lee un JSON de datos propio de la extensión (`validez_nacional.json` o `correspondencia.json`, vía `fetch(chrome.runtime.getURL(...))` — esto **debe** hacerse acá y no dentro de `motorTurbo`, porque `motorTurbo` corre inyectado en el MAIN world de la página objetivo, que no tiene acceso a `chrome.runtime`), y usa `chrome.scripting.executeScript` para inyectar `motorTurbo(config, dict)` en la pestaña activa (para poder llamar a las funciones propias de la página: `window.nuevoEstablecimiento`, `window.guardarEstab`, `window.nuevaNota`, `window.guardarNotas`, `window.validateInput`). `motorTurbo` es una única función con un bloque `if (config.modo === "...")` por modo:
  - `CORRESPONDENCIA`: completa en masa checkboxes de "Textual"/condición/año/mes hasta `config.limite` (20 o 42 materias) y adjunta un establecimiento con la normativa correcta según el año (busca en `correspondencia.json` por el año real de `config.anio`, no un texto fijo).
  - `SOLO_ANIO`: setea el `<select>` de año en cada fila que matchea `tr.${config.clase}`.
  - `SOLO_ESTAB`: aplica un establecimiento (ESTE/OTRO/DISP) a cada fila que matchea, usando el helper compartido `cargarEstablecimiento`.
  - `DUPLICAR`: parte un año en dos mitades por posición (`total/2`) y copia checkbox/nota/condición/mes/año/nota-textual/establecimiento de la primera mitad a la segunda (ver `docs/duplicado_materias.md` para la verificación de que el corte por mitad es correcto sin necesidad de matchear por nombre de materia).
  - `VALIDEZ_NACIONAL`: analiza las 3 años (cursada vs. correspondencia, continuidad entre años cursados) y **devuelve** (no escribe en el DOM) un `{ok, validezYear, texto}` — el panel muestra una recomendación con botón de copiar, para que el usuario la pegue a mano en el campo `#validezNacional` de la pestaña "Título". Reglas de negocio (confirmadas con el usuario, no derivables del código): la correspondencia solo puede darse en 1° año solo, o en 1°+2° — cualquier otro patrón devuelve un error explicativo en vez de adivinar.
  - `DETECTAR_PRIMERA_MATERIA`: busca la primera materia real (no correspondencia) aprobada en 2°/3° año, para alimentar el cálculo de fecha de correspondencia (marzo/agosto según el semestre, hecho client-side en `popup.js` vía `calcularFechaCorrespondencia`). Si 1° año ya tiene materias reales cargadas, corta con un error: eso significa que el alumno no entró por dictamen de correspondencia y el cálculo no aplica.
  - `VACIAR_ANIO`: borra la nota numérica (y la textual, si había una de una correspondencia previa) de todas las materias de un año, sin tocar condición/establecimiento/mes/año. Acción irreversible — `popup.js` pide `confirm()` antes de disparar el mensaje.

  Los modos que solo actúan sobre la grilla de notas terminan llamando a `window.guardarNotas()` (dispara un diálogo nativo de confirmación **bloqueante** — hay que aceptarlo para que la automatización siga). Los flujos funcionan simulando interacción de usuario: seteando `.value`, llamando `.click()`, disparando eventos sintéticos `change`/`focus`/`input`, y luego invocando las funciones globales de guardado de la página. El tiempo entre pasos usa `await wait(ms)` hardcodeado ajustado a la latencia real del sitio.

## Gotchas del sitio objetivo (no obvios, ya debuggeados)

- **La nota numérica (`nuevoDecimal{id}`) no se guarda con `.value = x` + `dispatchEvent('change')`.** El sitio arma el payload de `guardarNotas()` desde un modelo interno separado del DOM, que solo se actualiza llamando a `window.validateInput(el)` con el input exacto. Por eso existe el helper `fillNotaDecimal` en `background.js` (separado de `fastFill`, que sí alcanza para los `<select>` de condición/mes/año). **Ojo**: `validateInput(el)` no es específico del elemento — sobreescribe la nota de toda la fila con lo que le pases; nunca llamarlo con un `<select>` como argumento (corrompe la nota de esa fila con el código numérico del select).
- **El checkbox "Textual" no se persiste clickeándolo solo.** Solo queda confirmado en el servidor como efecto colateral de `window.nuevaNota()` (dentro del flujo de nota textual vía modal). El payload de `guardarNotas()` ni siquiera incluye un campo booleano de "textual" — la nota es un string único (numérico o textual) y el sitio infiere el tipo del lado del servidor.
- **`chrome.tabs.query({active:true, currentWindow:true})` puede apuntar a una pestaña sin permisos.** Como el panel queda fijo abierto (no hace falta re-clickear el ícono de la extensión entre acciones), es fácil terminar en una pestaña que no es la del Sistema de Títulos. La extensión usa `host_permissions` persistente (no `activeTab`, que se vence al navegar) y valida la URL de la pestaña activa antes de inyectar — si no matchea, corta con un mensaje claro en vez de un error crudo de Chrome.
- **Los JSON de datos** (`validez_nacional.json`, `correspondencia.json`) son la fuente de verdad de las tablas de normativa por año — no están hardcodeados en el código ni duplicados en Markdown. Si cambia la normativa de un año, o se agrega un año nuevo, se edita el `.json` correspondiente.

## Convenciones específicas de este código

- Los IDs en la página objetivo siguen un patrón `prefijo + idDeFila` (ej. `inputEstablecimiento{id}`, `checkTextual{id}`, `inputCondicion{id}`, `nuevoDecimal{id}`, `nuevoTextual{id}`) — la identidad de la fila es el sufijo numérico extraído del id del elemento, no un atributo `data-*` separado.
- Los tres años de materias se identifican por clase de `<tr>`: `group-item-1-año-primero-1-ciclo-unico`, `group-item-2-año-segundo-2-ciclo-unico`, `group-item-3-año-tercero-3-ciclo-unico`.
- Los objetos de configuración que viajan por `sendMessage` → argumentos de `executeScript` son la interfaz entre `popup.js` y `background.js`. Los modos que necesitan devolver algo al panel (`VALIDEZ_NACIONAL`, `DETECTAR_PRIMERA_MATERIA`) usan `sendResponse` + `return true` en el listener; el resto son fire-and-forget, igual que siempre.
