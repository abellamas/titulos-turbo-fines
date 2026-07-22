# BITÁCORA

Este archivo es la memoria compartida del proyecto entre máquinas (PC y notebook). No es documentación técnica del código (para eso está `CLAUDE.md`) — acá va el *por qué* de las decisiones y el estado de lo que se viene trabajando, para que cualquier sesión nueva de Claude Code, en cualquier máquina, se ponga al día leyendo este archivo antes de tocar nada.

## Cómo usarla

1. Al empezar a trabajar en cualquier PC: `git pull` primero, después pedirle a Claude que lea este archivo.
2. Al terminar algo importante en una sesión: agregar una entrada nueva arriba de todo (orden cronológico inverso), con fecha, qué se hizo y qué queda pendiente.
3. Esto es manual — no se actualiza solo. Si no se anota, se pierde.

## Por qué existe este archivo

El historial de charlas y la "memoria" de Claude Code viven localmente en cada PC (`~/.claude/...`), no viajan con el repo ni se sincronizan entre máquinas. Se evaluó usar la web app (claude.ai/code) para tener continuidad de sesión entre dispositivos, pero se descartó: este proyecto necesita cargar la extensión en un Chrome real y local para probarla, y una sesión en la nube no tiene acceso a eso. Por eso la solución es este archivo versionado en el repo: viaja con `git pull`/`git push` y cualquier sesión lo puede leer para recuperar contexto.

## Log

### 2026-07-22 (2)
- **Contexto de negocio clave, no obvio desde el código**: en Plan FINES una materia se cursa unificada (ej. "Matemática 1"), pero el sistema de títulos exige formato CENS, donde esa materia se parte en dos periodos. A veces es solo numeración (Matemática 1 → Matemática 1 + Matemática 2), pero a veces el nombre cambia directamente entre periodos (ej. FINES "Biología Ambiente y Salud" → CENS "Biología y Ambiente" + "Biología y Salud"). En ambos casos, nota y fecha deben ser idénticas en las dos mitades. **No existe todavía una tabla completa de estas equivalencias materia por materia** — pendiente armarla (a mano, según lo que sepa el usuario) antes de pensar en automatizar esta parte.
- Se evaluó y descartó usar MCPs de scraping externo (Firecrawl, Browserbase) para interactuar con la página de títulos: es un sistema autenticado de un organismo de gobierno, y mandarle credenciales/sesión a un servicio de terceros no es aceptable. Además la extensión ya resuelve la automatización de forma local y segura (inyecta JS directo en el Chrome del usuario, sin intermediarios).
- Se investigó la integración "Claude in Chrome" (flag `--chrome` de la CLI) para que Claude pueda inspeccionar la página objetivo directamente. Requiere: (1) tener la extensión "Claude for Chrome" instalada — el usuario ya la instaló con la cuenta `abellamas@abc.gob.ar` —, y (2) lanzar una sesión con `claude --chrome`. **Esta sesión de trabajo puntual corre en background y arrancó sin ese flag, así que no tiene la herramienta activa ni se le puede agregar en caliente**; tampoco es resumible vía `claude --continue` (no aparece indexada como sesión interactiva normal). Para usar control de Chrome hay que abrir una sesión interactiva nueva con `claude --chrome` en la carpeta del proyecto (que lea `CLAUDE.md`/`BITACORA.md` para tener contexto) y usarla en paralelo a esta para las partes que requieran inspeccionar la página en vivo.

### 2026-07-22
- Se creó el repositorio privado en GitHub: `abellamas/titulos-turbo-fines` (rama `main`), usando GitHub CLI (`gh`) instalado vía winget.
- Se agregó `CLAUDE.md` documentando arquitectura de la extensión (popup ↔ background.js ↔ `motorTurbo` inyectado en el MAIN world de la página objetivo).
- Se creó la rama `dev` para trabajar modificaciones sin tocar `main` directamente.
- Pendiente: definir de aquí en más el flujo real de trabajo entre `main` y `dev` (¿mergear a mano cuando algo esté probado y estable? ¿PR en GitHub?).
