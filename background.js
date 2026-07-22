chrome.commands.onCommand.addListener((command) => {
  if (command === "reload-extension") chrome.runtime.reload();
});

chrome.runtime.onMessage.addListener((request) => {
  if (request.accion === "GATILLAR") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.scripting.executeScript({ target: { tabId: tabs[0].id }, world: 'MAIN', func: motorTurbo, args: [request.data] });
    });
  }
});

function motorTurbo(config) {
    const wait = (ms) => new Promise(r => setTimeout(r, ms));
    const fastFill = (idEl, val) => {
        const el = document.getElementById(idEl);
        if (el) { el.value = val; el.dispatchEvent(new Event('change', { bubbles: true })); }
    };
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
                await cargarEstablecimiento(id, "DISP");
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