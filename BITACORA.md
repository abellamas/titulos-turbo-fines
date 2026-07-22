# BITÁCORA

Este archivo es la memoria compartida del proyecto entre máquinas (PC y notebook). No es documentación técnica del código (para eso está `CLAUDE.md`) — acá va el *por qué* de las decisiones y el estado de lo que se viene trabajando, para que cualquier sesión nueva de Claude Code, en cualquier máquina, se ponga al día leyendo este archivo antes de tocar nada.

## Cómo usarla

1. Al empezar a trabajar en cualquier PC: `git pull` primero, después pedirle a Claude que lea este archivo.
2. Al terminar algo importante en una sesión: agregar una entrada nueva arriba de todo (orden cronológico inverso), con fecha, qué se hizo y qué queda pendiente.
3. Esto es manual — no se actualiza solo. Si no se anota, se pierde.

## Por qué existe este archivo

El historial de charlas y la "memoria" de Claude Code viven localmente en cada PC (`~/.claude/...`), no viajan con el repo ni se sincronizan entre máquinas. Se evaluó usar la web app (claude.ai/code) para tener continuidad de sesión entre dispositivos, pero se descartó: este proyecto necesita cargar la extensión en un Chrome real y local para probarla, y una sesión en la nube no tiene acceso a eso. Por eso la solución es este archivo versionado en el repo: viaja con `git pull`/`git push` y cualquier sesión lo puede leer para recuperar contexto.

## Log

### 2026-07-22
- Se creó el repositorio privado en GitHub: `abellamas/titulos-turbo-fines` (rama `main`), usando GitHub CLI (`gh`) instalado vía winget.
- Se agregó `CLAUDE.md` documentando arquitectura de la extensión (popup ↔ background.js ↔ `motorTurbo` inyectado en el MAIN world de la página objetivo).
- Se creó la rama `dev` para trabajar modificaciones sin tocar `main` directamente.
- Pendiente: definir de aquí en más el flujo real de trabajo entre `main` y `dev` (¿mergear a mano cuando algo esté probado y estable? ¿PR en GitHub?).
