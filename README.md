# Títulos Turbo Fines

Extensión de Chrome que automatiza la carga repetitiva de datos en el
**Sistema Provincial de Títulos** (certificación de títulos CENS / Plan
FINES). Corre entera en tu propia computadora — no manda datos a ningún
lado, solo completa formularios en la página que ya tenés abierta, más
rápido de lo que se podría hacer a mano.

## Instalación

1. Descomprimí el `.zip` que te compartieron en cualquier carpeta de tu PC
   (no hace falta que sea un lugar especial, pero no la borres después:
   Chrome carga la extensión directo desde ahí).
2. Abrí Chrome y andá a `chrome://extensions`.
3. Arriba a la derecha, activá **"Modo de desarrollador"**.
4. Clic en **"Cargar sin empaquetar"** (o "Load unpacked") y seleccioná la
   carpeta que descomprimiste.
5. Te va a aparecer "Títulos Turbo Fines" en la lista de extensiones, y su
   ícono (un mate) en la barra de Chrome. Si no lo ves, clic en el ícono de
   rompecabezas 🧩 de la barra y fijalo (📌).

Listo, ya está instalada. Este paso se hace **una sola vez** por
computadora.

## Cómo usarla

1. Entrá al Sistema de Títulos (`misaplicaciones5.abc.gob.ar`) y abrí el
   título que querés cargar, en la solapa **Notas** o **Título** según la
   función.
2. Clic en el ícono del mate en la barra de Chrome. Se abre un panel fijo
   al costado del navegador (no se cierra solo, podés dejarlo abierto todo
   el tiempo que trabajes).
3. Elegí la función que necesitás del menú:

   | Función | Qué hace |
   |---|---|
   | **Correspondencia** | Completa en masa las materias de 1° año (o 1°+2°) como aprobadas por correspondencia, con la normativa correcta según el año. Incluye calculadora de fecha: detecta o pedís a mano la primera materia real aprobada, y calcula si corresponde marzo o agosto. |
   | **Aplicar año** | Cambia el ciclo lectivo (año) de todas las materias de un año de cursada de una sola vez. |
   | **Establecimiento** | Aplica un establecimiento (este/otro/DISP) a todas las materias de un año, o a todo el título. |
   | **Duplicar materias** | Copia checkbox, nota, condición, mes, año y establecimiento de la primera mitad de un año a la segunda (ej. cargás materias 1 a 10 y duplica 11 a 20). |
   | **Validez nacional** | Analiza las materias cargadas y sugiere qué normativa de validez nacional corresponde, con botón para copiarla — no la pega sola, la revisás y pegás vos en la pestaña Título. |
   | **Vaciar año** | Borra la nota de todas las materias de un año elegido. Pide confirmación porque no se puede deshacer. |

4. Después de usar cualquier función que muestre un cartel de confirmación
   del propio sitio ("los cambios se guardaron..."), aceptalo para que
   quede guardado de verdad.

## Cosas para tener en cuenta

- La extensión solo funciona sobre `misaplicaciones5.abc.gob.ar` — si el
  panel está abierto pero estás en otra pestaña, no va a poder hacer nada
  (te avisa en vez de tirar un error raro).
- **Vaciar año** es irreversible. Fijate bien qué año elegís antes de
  confirmar.
- Si algo deja de andar después de una actualización del sitio, avisale a
  quien mantiene esto — puede ser que algún ID interno del formulario haya
  cambiado.

## Actualizaciones

Cuando te pasen una versión nueva: repetí los pasos de instalación
apuntando a la carpeta nueva (o si es la misma carpeta con archivos
actualizados, andá a `chrome://extensions` y clic en el ícono de recargar ↻
de la extensión).

---
Diseñada por Abel Lamas · abellamasm@gmail.com
