# Verificación de simetría para duplicado de materias

Regla: dentro de cada grupo de año, se toman todas las filas en orden DOM y se
parten en dos mitades iguales (`total / 2`). La fila `i` de la primera mitad
duplica sus valores en la fila `i` de la segunda mitad. Verificado leyendo el
DOM real (formulario de prueba, DNI 123456789) — la correspondencia es 1:1 en
las tres tablas, sin excepciones.

## 1er año — 20 filas (10 + 10)

| # | Origen (1–10) | Destino (11–20) |
|---|---|---|
| 1 | M1 - CIENCIAS SOCIALES 1 | M2 - CIENCIAS SOCIALES 2 |
| 2 | M1 - PRÁCTICAS DEL LENGUAJE 1 | M2 - PRÁCTICAS DEL LENGUAJE 2 |
| 3 | M1 - BIOLOGÍA Y AMBIENTE | M2 - BIOLOGÍA Y SALUD |
| 4 | M1 - MATEMÁTICA 1 | M2 - MATEMÁTICA 2 |
| 5 | M1 - LENGUA ADICIONAL 1 | M2 - LENGUA ADICIONAL 2 |
| 6 | M1 - TECNOLOGÍA Y PRÁCTICAS DIGITALES 1 | M2 - TECNOLOGÍA Y PRÁCTICAS DIGITALES 2 |
| 7 | M1 - EDUCACIÓN FÍSICA 1 | M2 - EDUCACIÓN FÍSICA 2 |
| 8 | M1 - EDUCACIÓN ARTÍSTICA 1 | M2 - EDUCACIÓN ARTÍSTICA 2 |
| 9 | M1 - SOCIOLOGÍA 1 | M2 - SOCIOLOGÍA 2 |
| 10 | M1 - PSICOLOGÍA DEL DESARROLLO | M2 - PSICOLOGÍA SOCIAL E INSTITUCIONAL |

## 2do año — 22 filas (11 + 11)

| # | Origen (1–11) | Destino (12–22) |
|---|---|---|
| 1 | M3 - CIENCIAS SOCIALES 3 | M4 - CIENCIAS SOCIALES 4 |
| 2 | M3 - PRÁCTICAS DEL LENGUAJE 3 | M4 - PRÁCTICAS DEL LENGUAJE 4 |
| 3 | M3 - FÍSICA Y FENÓMENOS NATURALES | M4 - FÍSICA Y PROCESOS PRODUCTIVOS |
| 4 | M3 - MATEMÁTICA 3 | M4 - MATEMÁTICA 4 |
| 5 | M3 - LENGUA ADICIONAL 3 | M4 - LENGUA ADICIONAL 4 |
| 6 | M3 - CIUDADANÍA, SOCIEDAD Y CULTURA | M4 - RELACIONES LABORALES Y ORIENTACIÓN PROFESIONAL |
| 7 | M3 - TECNOLOGÍA Y PRÁCTICAS DIGITALES 3 | M4 - TECNOLOGÍA Y PRÁCTICAS DIGITALES 4 |
| 8 | M3 - EDUCACIÓN FÍSICA 3 | M4 - EDUCACIÓN FÍSICA 4 |
| 9 | M3 - EDUCACIÓN ARTÍSTICA 3 | M4 - EDUCACIÓN ARTÍSTICA 4 |
| 10 | M3 - DERECHOS HUMANOS 1 | M4 - DERECHOS HUMANOS 2 |
| 11 | M3 - METODOLOGÍA DE LA INVESTIGACIÓN 1 | M4 - METODOLOGÍA DE LA INVESTIGACIÓN 2 |

## 3er año — 20 filas (10 + 10)

| # | Origen (1–10) | Destino (11–20) |
|---|---|---|
| 1 | M5 - PROBLEMÁTICA SOCIAL ARGENTINA 1 | M6 - PROBLEMÁTICA SOCIAL ARGENTINA 2 |
| 2 | M5 - PRÁCTICAS DEL LENGUAJE 5 | M6 - PRÁCTICAS DEL LENGUAJE 6 |
| 3 | M5 - QUÍMICA Y TECNOLOGÍAS | M6 - QUÍMICA Y SOCIEDAD |
| 4 | M5 - MATEMÁTICA 5 | M6 - MATEMÁTICA 6 |
| 5 | M5 - LENGUA ADICIONAL 5 | M6 - LENGUA ADICIONAL 6 |
| 6 | M5 - TECNOLOGÍA Y PRÁCTICAS DIGITALES 5 | M6 - TECNOLOGÍA Y PRÁCTICAS DIGITALES 6 |
| 7 | M5 - EDUCACIÓN FÍSICA 5 | M6 - EDUCACIÓN FÍSICA 6 |
| 8 | M5 - EDUCACIÓN ARTÍSTICA 5 | M6 - EDUCACIÓN ARTÍSTICA 6 |
| 9 | M5 - FILOSOFÍA 1 | M6 - FILOSOFÍA 2 |
| 10 | M5 - COMUNICACIÓN Y CULTURA 1 | M6 - COMUNICACIÓN Y CULTURA 2 |

## Conclusión

No hace falta matchear por nombre/similaridad de materia: el corte
`total/2` por posición DOM alcanza y es exacto para las tres tablas. La
correspondencia semántica (M1↔M2, M3↔M4, M5↔M6, mismo nombre de eje temático)
se cumple en cada fila, incluso donde el nombre de la materia cambia bastante
entre módulos (ej. "CIUDADANÍA, SOCIEDAD Y CULTURA" ↔ "RELACIONES LABORALES Y
ORIENTACIÓN PROFESIONAL"), porque lo que importa es la posición, no el texto.
