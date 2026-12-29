# BITÁCORA

Este archivo es la memoria compartida del proyecto entre máquinas (PC y notebook). No es documentación técnica del código (para eso está `CLAUDE.md`) — acá va el *por qué* de las decisiones y el estado de lo que se viene trabajando, para que cualquier sesión nueva de Claude Code, en cualquier máquina, se ponga al día leyendo este archivo antes de tocar nada.

## Cómo usarla

1. Al empezar a trabajar en cualquier PC: `git pull` primero, después pedirle a Claude que lea este archivo.
2. Al terminar algo importante en una sesión: agregar una entrada nueva arriba de todo (orden cronológico inverso), con fecha, qué se hizo y qué queda pendiente.
3. Esto es manual — no se actualiza solo. Si no se anota, se pierde.

## Por qué existe este archivo

El historial de charlas y la "memoria" de Claude Code viven localmente en cada PC (`~/.claude/...`), no viajan con el repo ni se sincronizan entre máquinas. Se evaluó usar la web app (claude.ai/code) para tener continuidad de sesión entre dispositivos, pero se descartó: este proyecto necesita cargar la extensión en un Chrome real y local para probarla, y una sesión en la nube no tiene acceso a eso. Por eso la solución es este archivo versionado en el repo: viaja con `git pull`/`git push` y cualquier sesión lo puede leer para recuperar contexto.

## Log

### 2026-12-17
- Nueva sección "Cargar desde CENS 454" (modos `CARGAR_CENS` y `CARGAR_CENS_TITULO`): se pega lo que copia el botón "Copiar para Sistema de Títulos" de la app del CENS 454 y carga las notas y los datos de la solapa Título. **El usuario la probó con un título real y funciona.** Código en esta PC, todavía sin commit ni push.
- Pendientes (pedidos por el usuario, no empezados):
  - [ ] **Nombre:** cambiar "Cargar desde CENS 454" por "Varita mágica" o algo así.
  - [ ] **Confirmación de identidad:** hoy busca el DNI en el texto de la página, pero la página de notas no lo muestra en ninguna parte, así que siempre hay que tildar "Es el título correcto, cargar igual". Encontrar una forma segura de confirmar que el título abierto es del alumno copiado, para no cargar los datos de uno en el título de otro.
  - [ ] **Crear el título:** se hace en otra pestaña del sistema. Completar los datos personales (fecha y lugar de nacimiento, género, etc.) desde la app. Falta relevar los campos de esa pantalla y sumar esos datos a lo que copia la app.
  - [ ] Comprobar Economía y Gestión y la resolución vieja (6321/95) con un título abierto.
  - [ ] El botón "Validez nacional" de la extensión sigue con la regla vieja; la corregida está en la app (egreso menos 3 años cuando hay correspondencia).
  - [ ] Commit y push de estos cambios.

### 2026-07-23
- Sesión larga con Claude in Chrome (browser automation en vivo contra `misaplicaciones5.abc.gob.ar`, título de prueba DNI 123456789 "pirulo juan"). Pasó de v2.0 a **v3.2**. Resumen de lo agregado/cambiado:
  - **Modo `DUPLICAR`** (materias): copia checkbox/nota/condición/mes/año/nota-textual/establecimiento de la 1ª mitad de un año a la 2ª (verificado que el corte por posición `total/2` es correcto sin matchear nombres — ver `docs/duplicado_materias.md`).
  - **Comando `/reload-extension`**: recarga la extensión vía atajo de teclado (`Ctrl+Shift+U` → `chrome.commands` → `chrome.runtime.reload()`), porque las tools de browser no pueden tocar `chrome://extensions`.
  - **Rediseño completo del panel** (v3.0): pasó de popup a **side panel** fijo (`chrome.sidePanel`), paleta celeste/Sol de Mayo, tipografía Special Elite + IBM Plex, animación de "sello" al aplicar, ícono real del mate (el `icon.png` original resultó ser un JPEG mal etiquetado — se convirtió a PNG real y se le sacó el fondo blanco).
  - **Modo `VALIDEZ_NACIONAL`**: analiza cursada vs. correspondencia en los 3 años y sugiere (no escribe directo) la normativa de validez nacional correspondiente, con botón de copiar y tabla completa navegable. Reglas de negocio confirmadas con el usuario: la correspondencia solo puede darse en 1° solo o en 1°+2°.
  - **Modo `DETECTAR_PRIMERA_MATERIA` + cálculo de correspondencia**: detecta (o permite ingresar a mano) la primera materia real aprobada, calcula si corresponde marzo o agosto de qué año, y usa la normativa correcta de la época (antes se usaba siempre el texto de 2022+ sin importar el año).
  - **Modo `VACIAR_ANIO`**: borra la nota (numérica y textual) de todas las materias de un año elegido, con confirmación previa (irreversible).
  - Tablas de normativa (`validez_nacional.md`/`correspondencia.md`) migradas de Markdown a JSON (`validez_nacional.json`, `correspondencia.json`) como única fuente de verdad — los `.md` se borraron para evitar duplicación/drift.
  - **Bugs de fondo encontrados y corregidos** (documentados en detalle en `CLAUDE.md` → "Gotchas del sitio objetivo"): la nota numérica no se guarda con `.value` + `dispatchEvent`, requiere `window.validateInput(el)`; el checkbox "Textual" nunca se persiste clickeándolo solo; `activeTab` se vencía al navegar una vez que el panel quedó fijo abierto (se pasó a `host_permissions` persistente + validación de URL antes de inyectar).
  - `CLAUDE.md` reescrito de punta a punta para reflejar toda esta arquitectura nueva.
- Pendiente: falta relevar la orientación **Economía y Gestión** (por ahora solo se validó todo contra Ciencias Sociales) — el usuario dijo que lo retoma cuando tenga un título de esa orientación a mano.

### 2026-07-22 (2)
- **Contexto de negocio clave, no obvio desde el código**: en Plan FINES una materia se cursa unificada (ej. "Matemática 1"), pero el sistema de títulos exige formato CENS, donde esa materia se parte en dos periodos. A veces es solo numeración (Matemática 1 → Matemática 1 + Matemática 2), pero a veces el nombre cambia directamente entre periodos (ej. FINES "Biología Ambiente y Salud" → CENS "Biología y Ambiente" + "Biología y Salud"). En ambos casos, nota y fecha deben ser idénticas en las dos mitades. **No existe todavía una tabla completa de estas equivalencias materia por materia** — pendiente armarla (a mano, según lo que sepa el usuario) antes de pensar en automatizar esta parte.
- Se evaluó y descartó usar MCPs de scraping externo (Firecrawl, Browserbase) para interactuar con la página de títulos: es un sistema autenticado de un organismo de gobierno, y mandarle credenciales/sesión a un servicio de terceros no es aceptable. Además la extensión ya resuelve la automatización de forma local y segura (inyecta JS directo en el Chrome del usuario, sin intermediarios).
- Se investigó la integración "Claude in Chrome" (flag `--chrome` de la CLI) para que Claude pueda inspeccionar la página objetivo directamente. Requiere: (1) tener la extensión "Claude for Chrome" instalada — el usuario ya la instaló con la cuenta `abellamas@abc.gob.ar` —, y (2) lanzar una sesión con `claude --chrome`. **Esta sesión de trabajo puntual corre en background y arrancó sin ese flag, así que no tiene la herramienta activa ni se le puede agregar en caliente**; tampoco es resumible vía `claude --continue` (no aparece indexada como sesión interactiva normal). Para usar control de Chrome hay que abrir una sesión interactiva nueva con `claude --chrome` en la carpeta del proyecto (que lea `CLAUDE.md`/`BITACORA.md` para tener contexto) y usarla en paralelo a esta para las partes que requieran inspeccionar la página en vivo.

### 2026-07-22
- Se creó el repositorio privado en GitHub: `abellamas/titulos-turbo-fines` (rama `main`), usando GitHub CLI (`gh`) instalado vía winget.
- Se agregó `CLAUDE.md` documentando arquitectura de la extensión (popup ↔ background.js ↔ `motorTurbo` inyectado en el MAIN world de la página objetivo).
- Se creó la rama `dev` para trabajar modificaciones sin tocar `main` directamente.
- Pendiente: definir de aquí en más el flujo real de trabajo entre `main` y `dev` (¿mergear a mano cuando algo esté probado y estable? ¿PR en GitHub?).
