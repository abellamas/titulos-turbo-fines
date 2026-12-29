const diccAnios = { "2026": "1740", "2025": "1646", "2024": "1609", "2023": "1532", "2022": "1452", "2021": "1396", "2020": "1374" };
const diccMeses = { "DIC": "119", "ENERO": "358", "FEB": "359", "MAR": "360", "ABR": "361", "MAYO": "362", "JUN": "363", "JUL": "364", "AGOS": "365", "SEPT": "366", "OCT": "367", "NOV": "368" };
// Value del <select> de mes del sitio, indexado por número de mes calendario (1-12).
const mesNumeroAValue = { 1: "358", 2: "359", 3: "360", 4: "361", 5: "362", 6: "363", 7: "364", 8: "365", 9: "366", 10: "367", 11: "368", 12: "119" };
const nombresMeses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

// Correspondencia siempre cae en marzo o agosto (inicio de semestre), contando
// hacia atrás desde la primera materia real aprobada.
function calcularFechaCorrespondencia(anio, mes) {
    if (mes >= 3 && mes <= 7) return { anio, mes: 3 };
    if (mes >= 8 && mes <= 12) return { anio, mes: 8 };
    return null; // enero/febrero: caso raro, no se asume nada
}

function showSection(id) {
    document.getElementById('main-menu').style.display = 'none';
    document.querySelectorAll('.section').forEach(s => s.style.display = 'none');
    document.getElementById(id).style.display = 'block';
}

function showMain() {
    document.getElementById('main-menu').style.display = 'block';
    document.querySelectorAll('.section').forEach(s => s.style.display = 'none');
}

document.addEventListener('DOMContentLoaded', () => {
    const anioHtml = Object.keys(diccAnios).map(a => `<option value="${diccAnios[a]}">${a}</option>`).join('');
    document.getElementById('selAnioCorres').innerHTML = anioHtml;
    document.getElementById('selAnioSolo').innerHTML = anioHtml;
    document.getElementById('selMesCorres').innerHTML = Object.keys(diccMeses).map(m => `<option value="${diccMeses[m]}">${m}</option>`).join('');

    // "Primera materia aprobada": años/meses calendario reales (no values del sitio),
    // porque son un input para el cálculo, no un campo que se aplique directo.
    document.getElementById('selAnioPrimera').innerHTML = Object.keys(diccAnios).map(a => `<option value="${a}">${a}</option>`).join('');
    document.getElementById('selMesPrimera').innerHTML = nombresMeses.map((n, i) => `<option value="${i + 1}">${n}</option>`).join('');

    document.getElementById('go-cens').addEventListener('click', () => showSection('sec-cens'));
    document.getElementById('go-corres').addEventListener('click', () => showSection('sec-corres'));
    document.getElementById('go-anio').addEventListener('click', () => showSection('sec-anio'));
    document.getElementById('go-estab').addEventListener('click', () => showSection('sec-estab'));
    document.getElementById('go-duplicar').addEventListener('click', () => showSection('sec-duplicar'));
    document.getElementById('go-validez').addEventListener('click', () => showSection('sec-validez'));
    document.getElementById('go-vaciar').addEventListener('click', () => showSection('sec-vaciar'));
    document.querySelectorAll('.back-to-main').forEach(b => b.addEventListener('click', showMain));

    const stamp = (btn) => {
        btn.classList.remove('stamped');
        void btn.offsetWidth; // reinicia la animación si se clickea varias veces seguidas
        btn.classList.add('stamped');
    };

    document.getElementById('btnCorres').onclick = (e) => { stamp(e.currentTarget); chrome.runtime.sendMessage({ accion: "GATILLAR", data: { modo: "CORRESPONDENCIA", limite: document.getElementById('selCicloCorres').value, anio: document.getElementById('selAnioCorres').value, mes: document.getElementById('selMesCorres').value }}); };

    document.getElementById('btnDetectarPrimera').onclick = (e) => {
        chrome.runtime.sendMessage({ accion: "GATILLAR", data: { modo: "DETECTAR_PRIMERA_MATERIA" } }, (respuesta) => {
            if (!respuesta) return;
            if (respuesta.ok) {
                document.getElementById('selAnioPrimera').value = String(respuesta.year);
                document.getElementById('selMesPrimera').value = String(respuesta.month);
            } else {
                const errorBox = document.getElementById('corresCalculadoError');
                document.getElementById('corresCalculado').style.display = 'none';
                errorBox.textContent = respuesta.motivo;
                errorBox.style.display = 'block';
            }
        });
    };

    document.getElementById('btnCalcularCorres').onclick = () => {
        const resultBox = document.getElementById('corresCalculado');
        const errorBox = document.getElementById('corresCalculadoError');
        resultBox.style.display = 'none';
        errorBox.style.display = 'none';

        const anio = Number(document.getElementById('selAnioPrimera').value);
        const mes = Number(document.getElementById('selMesPrimera').value);
        const corres = calcularFechaCorrespondencia(anio, mes);
        if (!corres) {
            errorBox.textContent = 'Enero y febrero no caen en ningún semestre (marzo-julio / agosto-diciembre) — completá el mes de correspondencia a mano.';
            errorBox.style.display = 'block';
            return;
        }

        document.getElementById('selAnioCorres').value = diccAnios[String(corres.anio)];
        document.getElementById('selMesCorres').value = mesNumeroAValue[corres.mes];
        document.getElementById('corresCalculadoTexto').textContent = `${nombresMeses[corres.mes - 1]} ${corres.anio}`;
        resultBox.style.display = 'block';
    };
    document.getElementById('btnSoloAnio').onclick = (e) => { stamp(e.currentTarget); chrome.runtime.sendMessage({ accion: "GATILLAR", data: { modo: "SOLO_ANIO", clase: document.getElementById('selCicloAnio').value, anio: document.getElementById('selAnioSolo').value }}); };
    document.getElementById('btnEstab').onclick = (e) => { stamp(e.currentTarget); chrome.runtime.sendMessage({ accion: "GATILLAR", data: { modo: "SOLO_ESTAB", clase: document.getElementById('selCicloEstab').value, tipo: document.getElementById('selTipoEstab').value }}); };
    document.getElementById('btnDuplicar').onclick = (e) => { stamp(e.currentTarget); chrome.runtime.sendMessage({ accion: "GATILLAR", data: { modo: "DUPLICAR", clase: document.getElementById('selCicloDuplicar').value }}); };
    document.getElementById('btnValidez').onclick = (e) => {
        stamp(e.currentTarget);
        const resultadoBox = document.getElementById('validezResultado');
        const errorBox = document.getElementById('validezErrorBox');
        resultadoBox.style.display = 'none';
        errorBox.style.display = 'none';
        chrome.runtime.sendMessage({ accion: "GATILLAR", data: { modo: "VALIDEZ_NACIONAL" } }, (respuesta) => {
            if (!respuesta) return;
            if (respuesta.ok) {
                document.getElementById('validezTexto').textContent = respuesta.texto;
                document.getElementById('validezAnio').textContent = ` (${respuesta.validezYear})`;
                resultadoBox.style.display = 'block';
            } else {
                errorBox.textContent = respuesta.motivo;
                errorBox.style.display = 'block';
            }
        });
    };

    document.getElementById('btnCopiarValidez').onclick = (e) => {
        const btn = e.currentTarget;
        const texto = document.getElementById('validezTexto').textContent;
        navigator.clipboard.writeText(texto).then(() => {
            const original = btn.textContent;
            btn.textContent = '¡Copiado!';
            btn.classList.add('copiado');
            setTimeout(() => { btn.textContent = original; btn.classList.remove('copiado'); }, 1500);
        });
    };

    // Cargar desde CENS 454: se pega el JSON que copia la app y se muestra de quién es antes de cargar.
    const leerCens = () => {
        const alumno = document.getElementById('censAlumno'), error = document.getElementById('censErrorBox');
        alumno.style.display = error.style.display = document.getElementById('censOkBox').style.display = 'none';
        document.getElementById('censForzarWrap').style.display = 'none';
        document.getElementById('censForzar').checked = false;
        const txt = document.getElementById('txtCens').value.trim(); if (!txt) return null;
        try {
            const d = JSON.parse(txt);
            if (!d.dni || !Array.isArray(d.materias)) throw new Error();
            alumno.textContent = `${d.nombre} (DNI ${d.dni}) · ${d.materias.length} materias`;
            alumno.style.display = 'block';
            return d;
        } catch (err) {
            error.textContent = 'Eso no es lo que copia la app. Volvé a tocar "Copiar para Sistema de Títulos" y pegá de nuevo.';
            error.style.display = 'block';
            return null;
        }
    };
    document.getElementById('txtCens').addEventListener('input', leerCens);
    const enviarCens = (modo, btn) => {
        const forzar = document.getElementById('censForzar').checked, d = leerCens(); if (!d) return;
        stamp(btn);
        chrome.runtime.sendMessage({ accion: "GATILLAR", data: { modo, datos: d, forzar } }, (r) => {
            if (!r) return;
            const caja = document.getElementById(r.ok ? 'censOkBox' : 'censErrorBox');
            if (r.ok && !r.mensaje) return;
            caja.textContent = r.ok ? r.mensaje : r.motivo; caja.style.display = 'block';
            if (r.dni) document.getElementById('censForzarWrap').style.display = 'block';
        });
    };
    document.getElementById('btnCens').onclick = (e) => enviarCens("CARGAR_CENS", e.currentTarget);
    document.getElementById('btnCensTitulo').onclick = (e) => enviarCens("CARGAR_CENS_TITULO", e.currentTarget);

    document.getElementById('btnVaciar').onclick = (e) => {
        const cicloTexto = document.getElementById('selCicloVaciar').selectedOptions[0].textContent;
        if (!confirm(`¿Vaciar todas las materias de ${cicloTexto}? No se puede deshacer.`)) return;
        stamp(e.currentTarget);
        chrome.runtime.sendMessage({ accion: "GATILLAR", data: { modo: "VACIAR_ANIO", clase: document.getElementById('selCicloVaciar').value }});
    };

    document.getElementById('btnVerListaValidez').onclick = async (e) => {
        const wrap = document.getElementById('listaValidezWrap');
        if (wrap.style.display === 'block') { wrap.style.display = 'none'; return; }
        if (!document.getElementById('listaValidezBody').childElementCount) {
            const dict = await fetch('validez_nacional.json').then(r => r.json());
            document.getElementById('listaValidezBody').innerHTML = Object.keys(dict).sort().map(anio =>
                `<tr><td>${anio}${Number(anio) >= 2023 ? ' *' : ''}</td><td>${dict[anio]}</td></tr>`
            ).join('');
        }
        wrap.style.display = 'block';
    };
});