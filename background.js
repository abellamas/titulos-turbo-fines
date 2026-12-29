// Abre el panel lateral (queda fijo al costado, no se cierra al clickear afuera)
// en vez del popup chico al hacer clic en el ícono de la extensión.
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(console.error);

chrome.commands.onCommand.addListener((command) => {
  if (command === "reload-extension") chrome.runtime.reload();
});

// Como el panel queda fijo abierto, es fácil clickear un botón sin estar
// parado en la pestaña del sitio (login, otra pestaña, etc.) — la extensión
// solo tiene host_permissions ahí, así que hay que chequear antes de intentar
// inyectar nada, o Chrome tira un error crudo en la consola del service worker.
const SITIO_PERMITIDO = "https://misaplicaciones5.abc.gob.ar/";
const esTabValida = (tab) => !!tab?.url && tab.url.startsWith(SITIO_PERMITIDO);

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.accion !== "GATILLAR") return;
  const modo = request.data.modo;

  // VALIDEZ_NACIONAL y DETECTAR_PRIMERA_MATERIA necesitan devolver un resultado
  // al panel, así que usan su propio camino async con sendResponse. El resto de
  // los modos son fire-and-forget, igual que siempre — no los toca.
  const necesitaRespuesta = ["VALIDEZ_NACIONAL", "DETECTAR_PRIMERA_MATERIA", "CARGAR_CENS", "CARGAR_CENS_TITULO"].includes(modo);

  // El JSON vive fuera del código y se lee acá (service worker, con acceso a
  // chrome.runtime) porque motorTurbo corre inyectado en el MAIN world de la
  // página, donde no hay acceso a los archivos de la extensión.
  const jsonPromise =
    modo === "VALIDEZ_NACIONAL" ? fetch(chrome.runtime.getURL('validez_nacional.json')).then(r => r.json()) :
    modo === "CORRESPONDENCIA" ? fetch(chrome.runtime.getURL('correspondencia.json')).then(r => r.json()) :
    Promise.resolve(null);

  if (necesitaRespuesta) {
    Promise.all([jsonPromise, chrome.tabs.query({ active: true, currentWindow: true })])
      .then(([dict, tabs]) => {
        if (!esTabValida(tabs[0])) {
          return { ok: false, motivo: 'Abrí la pestaña del Sistema de Títulos antes de usar esto — el panel no puede leer otra página.' };
        }
        return chrome.scripting.executeScript({ target: { tabId: tabs[0].id }, world: 'MAIN', func: motorTurbo, args: [request.data, dict] })
          .then((injectionResults) => injectionResults[0]?.result ?? null);
      }).then(sendResponse).catch((err) => {
        sendResponse({ ok: false, motivo: 'Error interno: ' + err.message });
      });
    return true; // mantiene el canal abierto para la respuesta async
  }

  jsonPromise.then((dict) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!esTabValida(tabs[0])) {
        console.warn('Titulos Turbo Fines: abrí la pestaña del Sistema de Títulos antes de usar esto.');
        return;
      }
      chrome.scripting.executeScript({ target: { tabId: tabs[0].id }, world: 'MAIN', func: motorTurbo, args: [request.data, dict] })
        .catch((err) => console.error('Titulos Turbo Fines:', err.message));
    });
  });
});

function motorTurbo(config, dict) {
    const wait = (ms) => new Promise(r => setTimeout(r, ms));
    const fastFill = (idEl, val) => {
        const el = document.getElementById(idEl);
        if (el) { el.value = val; el.dispatchEvent(new Event('change', { bubbles: true })); }
    };
    // Año calendario real detrás del value numérico de cada <select> de Año.
    const valueToYear = { "1740": 2026, "1646": 2025, "1609": 2024, "1532": 2023, "1452": 2022, "1396": 2021, "1374": 2020 };
    // Mes calendario real (1-12) detrás del value numérico de cada <select> de Mes.
    const valueToMonth = { "119": 12, "358": 1, "359": 2, "360": 3, "361": 4, "362": 5, "363": 6, "364": 7, "365": 8, "366": 9, "367": 10, "368": 11 };
    // El campo de nota numérica (nuevoDecimal) es un caso especial: el sitio arma el
    // payload de guardarNotas() desde un modelo interno que solo se actualiza llamando
    // a validateInput(el) — asignar .value y disparar 'change' no alcanza, el valor
    // queda en el DOM pero invisible para el guardado. OJO: validateInput(el) no es
    // específico del elemento pasado, sino que sobreescribe la nota de TODA la fila con
    // el valor de "el" — nunca llamarlo con un <select> (condición/mes/año) como
    // argumento o corrompe la nota de esa fila con el código del select.
    const fillNotaDecimal = (idEl, val) => {
        const el = document.getElementById(idEl);
        if (el) {
            el.value = val;
            el.dispatchEvent(new Event('change', { bubbles: true }));
            if (window.validateInput) window.validateInput(el);
        }
    };

    async function cargarEstablecimiento(id, tipo, texto) {
        const cEstab = document.getElementById('inputEstablecimiento' + id);
        if (!cEstab) return;
        cEstab.dispatchEvent(new Event('focus'));
        if (window.nuevoEstablecimiento) window.nuevoEstablecimiento(cEstab);
        await wait(400);

        let radioId = "";
        let necesitaTexto = false;

        // CORRECCIÓN DE LÓGICA DE IDs
        if (tipo === "ESTE") {
            radioId = 'estab1';
        } else if (tipo === "OTRO") {
            radioId = 'estab2'; // Selecciona directamente el radio "OTRO ESTABLECIMIENTO"
            necesitaTexto = false;
        } else if (tipo === "DISP") {
            radioId = 'estab10'; // Selecciona el radio "OTRO: (ESPECIFICAR)"
            necesitaTexto = true;
        }

        const rb = document.getElementById(radioId);
        if (rb) {
            rb.click();
            if (necesitaTexto) {
                const iOtro = document.getElementById('otroEstab');
                if (iOtro) {
                    iOtro.value = texto || "DISP. N°21/22";
                    iOtro.dispatchEvent(new Event('input', { bubbles: true }));
                }
            }
            await wait(100);
            if (window.guardarEstab) window.guardarEstab(); // Guarda la selección
        }
    }

    // Mapea el texto visible del radio de nota textual (APROBADO, BUENO, ...) a su id de radio.
    const dictNotaTextual = {
        "APROBADO": "textualNota1", "A.M.S": "textualNota2", "A.S.": "textualNota3",
        "SUPERÓ": "textualNota5", "BUENO": "textualNota6", "MUY BUENO": "textualNota7",
        "EXCEPTUADO": "textualNota8"
    };

    async function cargarNotaTextual(id, texto) {
        const cNota = document.getElementById('nuevoTextual' + id);
        if (!cNota) return;
        cNota.dispatchEvent(new Event('focus'));
        if (window.nuevoTextualNota) window.nuevoTextualNota(cNota);
        await wait(350);

        const radioId = dictNotaTextual[texto.toUpperCase()];
        if (radioId) {
            const rb = document.getElementById(radioId);
            if (rb) rb.click();
        } else {
            const rOtra = document.getElementById('textualNota9');
            if (rOtra) rOtra.click();
            const iOtra = document.getElementById('textualNota10');
            if (iOtra) { iOtra.value = texto; iOtra.dispatchEvent(new Event('input', { bubbles: true })); }
        }
        await wait(100);
        if (window.nuevaNota) window.nuevaNota();
    }

    if (config.modo === "CORRESPONDENCIA") {
        (async () => {
            // La normativa de correspondencia depende de la época (docs/correspondencia.md
            // → correspondencia.json): antes de 2022 no era "DISP. N°21/22". Se busca por
            // el año real de la fecha de correspondencia elegida, no un texto fijo.
            const anioReal = valueToYear[config.anio];
            const textoNormativa = (dict && dict[anioReal]) || "DISP. N°21/22";

            const checkboxes = document.querySelectorAll('input[id^="checkTextual"]');
            const TOTAL = Math.min(checkboxes.length, parseInt(config.limite));
            for (let i = 0; i < TOTAL; i++) {
                const id = checkboxes[i].id.replace('checkTextual', '');
                if (!checkboxes[i].checked) checkboxes[i].click();
                fastFill('inputCondicion' + id, "1603");
                fastFill('inputAno' + id, config.anio);
                fastFill('inputMes' + id, config.mes);
                const cNota = document.getElementById('nuevoTextual' + id);
                if (cNota) {
                    cNota.dispatchEvent(new Event('focus'));
                    if (window.nuevoTextualNota) window.nuevoTextualNota(cNota);
                    await wait(350);
                    const rAprob = document.getElementById('textualNota1');
                    if (rAprob) { rAprob.click(); if (window.nuevaNota) window.nuevaNota(); }
                }
                await wait(250);
                await cargarEstablecimiento(id, "DISP", textoNormativa);
                await wait(350);
            }
            if (window.guardarNotas) window.guardarNotas();
            alert("Correspondencia Ejecutada.");
        })();
    }

    if (config.modo === "SOLO_ANIO") {
        const filas = document.querySelectorAll(`tr.${config.clase}`);
        filas.forEach(f => {
            const sAnio = f.querySelector('select[id^="inputAno"]');
            if (sAnio) { sAnio.value = config.anio; sAnio.dispatchEvent(new Event('change', { bubbles: true })); }
        });
        if (window.guardarNotas) window.guardarNotas();
        alert("Años Aplicados.");
    }

    if (config.modo === "DUPLICAR") {
        (async () => {
            const filas = [...document.querySelectorAll(`tr.${config.clase}`)];
            const mitad = Math.floor(filas.length / 2);
            const getId = (tr) => tr.querySelector('input[id^="checkTextual"]')?.id.replace('checkTextual', '');

            for (let i = 0; i < mitad; i++) {
                const idO = getId(filas[i]);
                const idD = getId(filas[mitad + i]);
                if (!idO || !idD) continue;

                // El checkbox "Textual" no se persiste clickeándolo solo (verificado):
                // solo queda guardado en el servidor como efecto colateral de nuevaNota()
                // dentro de cargarNotaTextual, más abajo. Clickearlo acá no sirve de nada.
                fillNotaDecimal('nuevoDecimal' + idD, document.getElementById('nuevoDecimal' + idO).value);
                fastFill('inputCondicion' + idD, document.getElementById('inputCondicion' + idO).value);
                fastFill('inputAno' + idD, document.getElementById('inputAno' + idO).value);
                fastFill('inputMes' + idD, document.getElementById('inputMes' + idO).value);
                await wait(150);

                const notaTexto = document.getElementById('nuevoTextual' + idO).value.trim();
                if (notaTexto) {
                    await cargarNotaTextual(idD, notaTexto);
                    await wait(300);
                }

                const estabTexto = document.getElementById('inputEstablecimiento' + idO).value.trim();
                if (estabTexto) {
                    await cargarEstablecimiento(idD, "DISP", estabTexto);
                    await wait(300);
                }
            }
            if (window.guardarNotas) window.guardarNotas();
            alert("Materias Duplicadas.");
        })();
    }

    if (config.modo === "VALIDEZ_NACIONAL") {
        // dict llega como parámetro, leído por el service worker desde
        // validez_nacional.json (ver chrome.runtime.onMessage más arriba).

        function analizarGrupo(clase) {
            const materias = [...document.querySelectorAll(`tr.${clase}`)].map(tr => {
                const id = tr.querySelector('input[id^="checkTextual"]')?.id.replace('checkTextual', '');
                if (!id) return null;
                const cond = document.getElementById('inputCondicion' + id)?.value;
                const anioVal = document.getElementById('inputAno' + id)?.value;
                const mesVal = document.getElementById('inputMes' + id)?.value;
                const dec = document.getElementById('nuevoDecimal' + id)?.value.trim();
                const txt = document.getElementById('nuevoTextual' + id)?.value.trim();
                return { cond, anioVal, mesVal, aprobada: !!(dec || txt) };
            }).filter(Boolean);

            const aprobadas = materias.filter(m => m.aprobada);
            // Correspondencia es siempre de todo el año, nunca de una materia aislada.
            const esCorrespondencia = aprobadas.length > 0 && aprobadas.every(m => m.cond === "1603");

            const conteoAnios = {};
            aprobadas.forEach(m => { conteoAnios[m.anioVal] = (conteoAnios[m.anioVal] || 0) + 1; });
            const anioModaVal = Object.keys(conteoAnios).sort((a, b) => conteoAnios[b] - conteoAnios[a])[0];
            const anioCursado = valueToYear[anioModaVal];

            const fechas = aprobadas
                .map(m => ({ year: valueToYear[m.anioVal], month: valueToMonth[m.mesVal] }))
                .filter(f => f.year && f.month)
                .sort((a, b) => (a.year * 100 + a.month) - (b.year * 100 + b.month));

            return {
                esCorrespondencia,
                anioCursado,
                primerAnio: fechas[0]?.year,
                ultimoAnio: fechas[fechas.length - 1]?.year
            };
        }

        const g1 = analizarGrupo('group-item-1-año-primero-1-ciclo-unico');
        const g2 = analizarGrupo('group-item-2-año-segundo-2-ciclo-unico');
        const g3 = analizarGrupo('group-item-3-año-tercero-3-ciclo-unico');

        const corr = [g1, g2, g3].map((g, i) => g.esCorrespondencia ? i + 1 : null).filter(Boolean);
        const corrKey = corr.join(',');

        if (!(corrKey === '' || corrKey === '1' || corrKey === '1,2')) {
            return { ok: false, motivo: `Se detectó correspondencia en un patrón no soportado (año/s ${corrKey || 'ninguno'}). La correspondencia solo puede aplicarse a todo 1° año, o a todo 1° y 2° año.` };
        }

        let validezYear;
        if (corr.length === 0) {
            if (!g1.anioCursado) return { ok: false, motivo: '1° año no tiene materias aprobadas cargadas.' };
            validezYear = g1.anioCursado;
        } else if (corr.length === 2) {
            if (!g3.ultimoAnio) return { ok: false, motivo: '3° año no tiene materias aprobadas cargadas.' };
            validezYear = g3.ultimoAnio - 2;
        } else {
            if (!g2.anioCursado || !g3.anioCursado) return { ok: false, motivo: '2° y/o 3° año no tienen materias aprobadas cargadas.' };
            const consecutivo = (g3.anioCursado - g2.anioCursado) === 1;
            if (consecutivo) {
                if (!g3.ultimoAnio) return { ok: false, motivo: '3° año no tiene materias aprobadas cargadas.' };
                validezYear = g3.ultimoAnio - 2;
            } else {
                if (!g2.primerAnio) return { ok: false, motivo: '2° año no tiene materias aprobadas cargadas.' };
                validezYear = g2.primerAnio - 1;
            }
        }

        const texto = dict[validezYear];
        if (!texto) {
            return { ok: false, motivo: `El año calculado (${validezYear}) está fuera del rango documentado (2010-2026).` };
        }

        return { ok: true, validezYear, texto };
    }

    if (config.modo === "DETECTAR_PRIMERA_MATERIA") {
        function materiasReales(clase) {
            return [...document.querySelectorAll(`tr.${clase}`)].map(tr => {
                const id = tr.querySelector('input[id^="checkTextual"]')?.id.replace('checkTextual', '');
                if (!id) return null;
                if (document.getElementById('inputCondicion' + id)?.value === "1603") return null; // correspondencia no cuenta
                const dec = document.getElementById('nuevoDecimal' + id)?.value.trim();
                const txt = document.getElementById('nuevoTextual' + id)?.value.trim();
                if (!dec && !txt) return null;
                return {
                    year: valueToYear[document.getElementById('inputAno' + id)?.value],
                    month: valueToMonth[document.getElementById('inputMes' + id)?.value]
                };
            }).filter(f => f && f.year && f.month);
        }

        // Si 1° año ya tiene materias con nota real (no correspondencia) cargadas,
        // significa que el alumno NO entró por dictamen de correspondencia — cursó
        // 1° año normal. En ese caso no hay nada que calcular acá.
        if (materiasReales('group-item-1-año-primero-1-ciclo-unico').length > 0) {
            return { ok: false, motivo: '1° año ya tiene materias cursadas con nota real cargadas (no correspondencia). Eso significa que no ingresó por dictamen de correspondencia, así que este cálculo no corresponde.' };
        }

        // La primera materia real aprobada en 2° o 3° año (después del bloque de
        // correspondencia en 1°) es la fecha que dispara el cálculo.
        const fechas = [
            ...materiasReales('group-item-2-año-segundo-2-ciclo-unico'),
            ...materiasReales('group-item-3-año-tercero-3-ciclo-unico')
        ];

        if (!fechas.length) {
            return { ok: false, motivo: 'No se encontraron materias aprobadas (no correspondencia) cargadas todavía en 2° o 3° año.' };
        }
        fechas.sort((a, b) => (a.year * 100 + a.month) - (b.year * 100 + b.month));
        return { ok: true, year: fechas[0].year, month: fechas[0].month };
    }

    if (config.modo === "CARGAR_CENS" || config.modo === "CARGAR_CENS_TITULO") {
        // Datos copiados desde la trayectoria de la app del CENS 454 (botón "Copiar para Sistema de Títulos"):
        // { dni, nombre, materias: [{ m: módulo, n: nombre, nota, cond, mes: "07", anio: "2023", estab: "ESTE" | "OTRO" | texto }] }.
        // Cada materia se busca por su nombre en la grilla ("M1 - CIENCIAS SOCIALES 1"), no por posición: si alguna
        // no aparece (otra orientación, otra resolución, otro título abierto) no se carga nada.
        const norm = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
        const datos = config.datos;
        if (!config.forzar && !document.body.innerText.includes(datos.dni)) {
            return { ok: false, dni: true, motivo: `No veo el DNI ${datos.dni} (${datos.nombre}) en esta página. ¿Es el título correcto?` };
        }
        if (config.modo === "CARGAR_CENS_TITULO") {
            // Solapa Título: se completan los campos y se deja la solapa abierta; el Guardar lo toca el usuario.
            const t = datos.titulo || {}, campos = { fechaEgreso: t.fecha_egreso, validezNacional: t.validez, nroLibroMatriz: t.libro, nroFolio: t.folio, observaciones: t.observaciones };
            const hechos = [];
            for (const [idEl, val] of Object.entries(campos)) {
                const el = document.getElementById(idEl); if (!el || !val) continue;
                el.value = val; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
                hechos.push(idEl);
            }
            if (!hechos.length) return { ok: false, motivo: 'No hay datos del título en la app (fecha de egreso, validez, folio, observaciones) o no encontré la solapa Título.' };
            [...document.querySelectorAll('a')].find(a => a.textContent.trim() === 'Título')?.click();
            const faltan = Object.keys(campos).filter(k => !hechos.includes(k));
            return { ok: true, mensaje: `Completé ${hechos.length} campos en la solapa Título${faltan.length ? ' (sin dato en la app: ' + faltan.join(', ') + ')' : ''}. Revisalos y tocá Guardar.` };
        }
        // Cada fila: su año (clase group-item-N-...), su módulo si lo dice ("M3 - ...") y el nombre sin ese prefijo.
        const filas = [];
        document.querySelectorAll('tr').forEach(tr => {
            const id = tr.querySelector('input[id^="checkTextual"]')?.id.replace('checkTextual', '');
            const anio = (tr.className.match(/group-item-(\d)-/) || [])[1];
            if (!id || !tr.cells[1] || !anio) return;
            const txt = norm(tr.cells[1].textContent), mod = txt.match(/^M(\d+) /);
            filas.push({ id, anio: +anio, mod: mod ? +mod[1] : null, nombre: mod ? txt.slice(mod[0].length) : txt });
        });
        if (!filas.length) return { ok: false, motivo: 'No encontré la grilla de materias: abrí el título en la solapa Notas.' };
        // Algunos nombres están abreviados en la app ("REL LABORALES Y ORIENTACION PROF" = "RELACIONES LABORALES Y
        // ORIENTACION PROFESIONAL"): si no hay coincidencia exacta, vale la única fila del mismo año/módulo donde cada
        // palabra de la app es el comienzo de una palabra de la grilla, en el mismo orden.
        const abrevia = (a, b) => { const pb = b.split(' '); let j = 0; return a.split(' ').every(w => { while (j < pb.length && !pb[j].startsWith(w)) j++; return j++ < pb.length; }); };
        const filaDe = (m) => {
            const anio = datos.r === '6321/95' ? m.m : Math.ceil(m.m / 2), n = norm(m.n);  // en la 6321/95 cada módulo es un año
            const delAnio = filas.filter(f => f.anio === anio && (f.mod === null || f.mod === m.m));
            const exacta = delAnio.filter(f => f.nombre === n);
            if (exacta.length === 1) return exacta[0].id;
            const parecidas = delAnio.filter(f => abrevia(n, f.nombre));
            return parecidas.length === 1 ? parecidas[0].id : null;
        };
        const ids = new Map(datos.materias.map(m => [m, filaDe(m)]));
        const sinFila = datos.materias.filter(m => !ids.get(m)).map(m => m.n);
        if (sinFila.length) return { ok: false, motivo: 'Estas materias de la app no están en el título abierto (¿otra orientación?), no se cargó nada: ' + sinFila.join(', ') };

        // Condición, mes y año se eligen por el texto de la opción ("REGULAR", "JUL.", "2023"), no por el value interno.
        const elegir = (idEl, texto) => {
            const s = document.getElementById(idEl); if (!s || !texto) return;
            const o = [...s.options].find(o => norm(o.text) === norm(texto)); if (!o) return;
            s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true }));
        };
        const MES = { "03": "MAR", "07": "JUL", "08": "AGOS", "10": "OCT", "12": "DIC" };
        (async () => {
            for (const m of datos.materias) {
                const id = ids.get(m);
                if (m.cond === 'CORRESPONDENCIA') {  // por correspondencia: nota textual APROBADO, como en el modo CORRESPONDENCIA
                    const cb = document.getElementById('checkTextual' + id);
                    if (cb && !cb.checked) cb.click();
                    await cargarNotaTextual(id, 'APROBADO');
                    await wait(250);
                } else {
                    fillNotaDecimal('nuevoDecimal' + id, Number(m.nota).toFixed(2));  // el sistema la quiere como 9.00 / 10.00
                }
                elegir('inputCondicion' + id, m.cond);
                elegir('inputMes' + id, MES[m.mes]);
                elegir('inputAno' + id, m.anio);
                await wait(150);
                if (m.estab) {
                    await cargarEstablecimiento(id, (m.estab === 'ESTE' || m.estab === 'OTRO') ? m.estab : 'DISP', m.estab);
                    await wait(300);
                }
            }
            alert(`Se cargaron ${datos.materias.length} materias de ${datos.nombre}. Revisalas y aceptá el guardado.`);
            if (window.guardarNotas) window.guardarNotas();
        })();
        return { ok: true, cantidad: datos.materias.length };
    }

    if (config.modo === "VACIAR_ANIO") {
        (async () => {
            const filas = [...document.querySelectorAll(`tr.${config.clase}`)];
            for (const tr of filas) {
                const id = tr.querySelector('input[id^="checkTextual"]')?.id.replace('checkTextual', '');
                if (!id) continue;
                // fillNotaDecimal pisa el modelo interno de nota (armarJsonNotas) sea
                // cual sea su origen (numérica o textual vía correspondencia) — pero el
                // campo visual de nota textual no se limpia solo, hay que hacerlo aparte
                // para que no quede mostrando el valor viejo hasta el próximo reload.
                fillNotaDecimal('nuevoDecimal' + id, "");
                const cTextual = document.getElementById('nuevoTextual' + id);
                if (cTextual) cTextual.value = "";
                await wait(100);
            }
            if (window.guardarNotas) window.guardarNotas();
            alert("Año Vaciado.");
        })();
    }

    if (config.modo === "SOLO_ESTAB") {
        (async () => {
            const filas = (config.clase === "all") ? document.querySelectorAll('tr') : document.querySelectorAll(`tr.${config.clase}`);
            for (let f of filas) {
                const inputE = f.querySelector('input[id^="inputEstablecimiento"]');
                if (inputE) {
                    const id = inputE.id.replace('inputEstablecimiento', '');
                    await cargarEstablecimiento(id, config.tipo);
                    await wait(250);
                }
            }
            alert("Establecimiento Aplicados.");
        })();
    }
}