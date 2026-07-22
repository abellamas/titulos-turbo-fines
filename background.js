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

    async function cargarEstablecimiento(id, tipo) {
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
                    iOtro.value = "DISP. N°21/22"; 
                    iOtro.dispatchEvent(new Event('input', { bubbles: true })); 
                }
            }
            await wait(100);
            if (window.guardarEstab) window.guardarEstab(); // Guarda la selección
        }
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
            alert("Correspondencia Ejecutada.");
        })();
    }

    if (config.modo === "SOLO_ANIO") {
        const filas = document.querySelectorAll(`tr.${config.clase}`);
        filas.forEach(f => {
            const sAnio = f.querySelector('select[id^="inputAno"]');
            if (sAnio) { sAnio.value = config.anio; sAnio.dispatchEvent(new Event('change', { bubbles: true })); }
        });
        alert("Años Aplicados.");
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