---
description: Recarga la extensión "Turbo CENS Ultra Pro" en Chrome después de editar manifest.json/popup.js/background.js, sin que el usuario tenga que ir a chrome://extensions.
---

# Reload Extension

Objetivo: recargar la extensión Chrome "Turbo CENS Ultra Pro" para que tome
los cambios recién hechos en `manifest.json`, `popup.html`, `popup.js` o
`background.js`. No hay paso de build — Chrome lee los archivos directo del
disco.

## Por qué no se usa chrome://extensions

Las tools `mcp__claude-in-chrome__*` no pueden navegar ni interactuar con
URLs internas del navegador (`chrome://...`) — lo bloquean explícitamente.
Por eso el reload se dispara con un atajo de teclado en vez de clickear el
botón de recarga en esa página.

## Mecanismo

`manifest.json` define un `commands.reload-extension` con
`suggested_key: "Ctrl+Shift+U"`. `background.js` escucha ese comando con
`chrome.commands.onCommand` y llama `chrome.runtime.reload()` (la extensión
se recarga a sí misma). Chrome captura ese atajo globalmente sin importar qué
página esté enfocada.

## Pasos

1. Si las tools `mcp__claude-in-chrome__*` no están cargadas, cargarlas con
   `ToolSearch("select:mcp__claude-in-chrome__tabs_context_mcp,mcp__claude-in-chrome__computer")`.
2. Obtener contexto de pestañas (`tabs_context_mcp`) y elegir cualquier
   pestaña normal (no `chrome://newtab`, no una `chrome://` — tiene que ser
   una página web real para que el `computer` tool pueda enviar la tecla).
3. Enviar el atajo con `computer` acción `key`, `text: "ctrl+shift+u"`.
4. No hay confirmación visual directa de que recargó (no es una página que
   podamos leer). Para verificar, esperar ~1s y, si hay una pestaña abierta
   del sitio objetivo, refrescarla y probar que el popup/los flujos toman el
   código nuevo (por ejemplo abrir el popup y ver que aparece una sección
   nueva recién agregada).

## Setup único por máquina (no lo hace este comando)

- La extensión debe estar cargada como "unpacked" en esa máquina apuntando a
  este directorio (`chrome://extensions` → Modo desarrollador → "Cargar sin
  empaquetar"). Ese picker de carpeta es nativo del SO, no se puede
  automatizar — lo hace el usuario una sola vez por máquina (esta PC y la
  notebook).
- Chrome debe haber asignado el atajo `Ctrl+Shift+U` a este comando sin
  conflicto. Si el usuario reporta que el atajo no hace nada, revisar
  `chrome://extensions/shortcuts` (ahí sí requiere que el usuario lo revise
  manualmente, nosotros no podemos entrar a esa página) y reasignar si otro
  atajo lo pisó.
- Este mecanismo (`commands` + `chrome.runtime.reload()`) recién funciona
  después de que el usuario haga UN reload manual inicial en
  chrome://extensions luego de agregar este código — antes de eso el atajo
  no existe todavía en la extensión cargada.
