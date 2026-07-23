---
description: Sube la versión, commitea, mergea dev→main, arma el zip para compartir y publica una GitHub Release con ese zip adjunto.
---

# Release

Objetivo: repetir el flujo que se hizo a mano para publicar "Titulos Turbo
Fines" — subir de versión, dejar todo commiteado en `main`, y dejar una
GitHub Release lista con el `.zip` para pasarle a los compañeros.

Uso: `/release` (usa la próxima versión patch automáticamente) o
`/release 3.4` (versión explícita).

## Pasos

1. **Determinar la versión nueva.**
   - Si el usuario pasó un argumento (ej. `3.4`), usar ese valor.
   - Si no, leer `"version"` de `manifest.json` y subir el último número
     (patch) en 1 — ej. `3.3` → `3.4`. Confirmar con el usuario si no está
     claro si el cambio amerita minor/major en vez de patch.

2. **Verificar que no queden cambios sin commitear** (`git status` en la
   rama `dev`). Si hay cambios de código pendientes de esta sesión,
   commitearlos primero con un mensaje propio describiéndolos (no mezclar
   con el commit de versión).

3. **Bump de versión** en dos lugares (deben quedar iguales):
   - `manifest.json` → `"version"`.
   - `popup.html` → el `<span class="version-chip">vX.Y</span>` dentro del
     header.

4. **Validar sintaxis** antes de commitear: `node --check background.js`,
   `node --check popup.js`, y confirmar que `manifest.json` parsea como
   JSON válido.

5. **Commit + push a `dev`.** Mensaje corto, ej.
   `vX.Y: <resumen de una línea de lo más relevante del bump>`. Incluir el
   trailer `Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>` como en
   el resto de los commits del repo.

6. **Mergear `dev` → `main`** (fast-forward esperado; si no lo es, avisar
   al usuario antes de resolver cualquier conflicto — no forzar nada) y
   pushear `main`. Volver a dejar la rama activa en `dev` al terminar,
   que es donde se sigue trabajando.

7. **Armar el zip para compartir**, con SOLO los archivos que un compañero
   necesita para instalar (no archivos internos de desarrollo):
   `manifest.json`, `popup.html`, `popup.js`, `background.js`, `icon.png`,
   `validez_nacional.json`, `correspondencia.json`, `README.md`. Nunca
   incluir `.claude/`, `.git/`, `CLAUDE.md`, `BITACORA.md`, `docs/`,
   `.gitignore`. Armar en una carpeta temporal fuera del repo (ej.
   `../titulos-turbo-fines-vX.Y/`) y comprimir a
   `../titulos-turbo-fines-vX.Y.zip`, después borrar la carpeta temporal
   (dejar solo el .zip).

8. **Redactar las notas de la release** a partir de los commits nuevos
   desde la última versión (`git log --oneline <tag-anterior>..HEAD` si
   existe un tag previo, si no `git log --oneline` de los commits más
   recientes relevantes). Formato: una sección corta de qué trae esta
   versión, en español, sin tecnicismos internos — están pensadas para
   compañeros de trabajo, no para otro desarrollador.

9. **Crear la release en GitHub** con `gh release create vX.Y <ruta-al-zip>
   --target main --title "vX.Y" --notes "..."`. Confirmar que el repo
   existe y está bien apuntado con `gh repo view` antes si hay dudas.

10. Reportar al usuario el link de la release
    (`https://github.com/<owner>/<repo>/releases/tag/vX.Y`) para que se lo
    pase a sus compañeros.

## Notas

- Si el repo fuera privado, la release sigue funcionando igual — el link
  solo lo van a poder abrir personas con acceso al repo.
- No renombrar ni reestructurar el bloque de pasos si el usuario pide un
  "release rápido" sin todo esto — en ese caso, preguntar explícitamente
  qué pasos saltear en vez de asumir.
