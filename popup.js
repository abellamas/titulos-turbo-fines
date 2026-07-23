const diccAnios = { "2026": "1740", "2025": "1646", "2024": "1609", "2023": "1532", "2022": "1452", "2021": "1396", "2020": "1374" };
const diccMeses = { "DIC": "119", "ENERO": "358", "FEB": "359", "MAR": "360", "ABR": "361", "MAYO": "362", "JUN": "363", "JUL": "364", "AGOS": "365", "SEPT": "366", "OCT": "367", "NOV": "368" };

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

    document.getElementById('go-corres').addEventListener('click', () => showSection('sec-corres'));
    document.getElementById('go-anio').addEventListener('click', () => showSection('sec-anio'));
    document.getElementById('go-estab').addEventListener('click', () => showSection('sec-estab'));
    document.getElementById('go-duplicar').addEventListener('click', () => showSection('sec-duplicar'));
    document.getElementById('go-validez').addEventListener('click', () => showSection('sec-validez'));
    document.querySelectorAll('.back-to-main').forEach(b => b.addEventListener('click', showMain));

    const stamp = (btn) => {
        btn.classList.remove('stamped');
        void btn.offsetWidth; // reinicia la animación si se clickea varias veces seguidas
        btn.classList.add('stamped');
    };

    document.getElementById('btnCorres').onclick = (e) => { stamp(e.currentTarget); chrome.runtime.sendMessage({ accion: "GATILLAR", data: { modo: "CORRESPONDENCIA", limite: document.getElementById('selCicloCorres').value, anio: document.getElementById('selAnioCorres').value, mes: document.getElementById('selMesCorres').value }}); };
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