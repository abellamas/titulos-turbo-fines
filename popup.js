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
    document.querySelectorAll('.back-to-main').forEach(b => b.addEventListener('click', showMain));

    document.getElementById('btnCorres').onclick = () => chrome.runtime.sendMessage({ accion: "GATILLAR", data: { modo: "CORRESPONDENCIA", limite: document.getElementById('selCicloCorres').value, anio: document.getElementById('selAnioCorres').value, mes: document.getElementById('selMesCorres').value }});
    document.getElementById('btnSoloAnio').onclick = () => chrome.runtime.sendMessage({ accion: "GATILLAR", data: { modo: "SOLO_ANIO", clase: document.getElementById('selCicloAnio').value, anio: document.getElementById('selAnioSolo').value }});
    document.getElementById('btnEstab').onclick = () => chrome.runtime.sendMessage({ accion: "GATILLAR", data: { modo: "SOLO_ESTAB", clase: document.getElementById('selCicloEstab').value, tipo: document.getElementById('selTipoEstab').value }});
    document.getElementById('btnDuplicar').onclick = () => chrome.runtime.sendMessage({ accion: "GATILLAR", data: { modo: "DUPLICAR", clase: document.getElementById('selCicloDuplicar').value }});
});