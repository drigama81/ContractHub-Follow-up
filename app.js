// ===== DATA =====
let data = [];
let sortCol = 'entidade';
let sortAsc = true;
let pendingImport = [];

const STORAGE_KEY = 'contracthub_data';

// Load from localStorage on start
function loadData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) { try { data = JSON.parse(saved); } catch(e) { data = []; } }
  // Pre-load data from original file if empty
  if (data.length === 0) { data = getDefaultData(); }
  renderTable();
  updateStats();
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function getDefaultData() {
  return [
    { id: 1, entidade: 'CM Viseu', presencas: 'João Madeira\nHenrique Mourisca\nNuno Milagres\nNuno Andrade', dataReuniao: '', apresentacoes: 'Literacia Digital\nContractHub\nGestão Arrendamento Municipal\nGeração de CE', contactoEntidade: '', contactoSoftinsa: 'Nuno Andrade', emailsEnviados: '', estado: '', emQuePontoEsta: '' },
    { id: 2, entidade: 'CM Tomar', presencas: 'João Madeira\nHenrique Mourisca\nNuno Milagres\nPaulo Costa', dataReuniao: '', apresentacoes: 'ContractHub', contactoEntidade: '', contactoSoftinsa: 'Henrique Mourisca', emailsEnviados: '', estado: '', emQuePontoEsta: '' },
    { id: 3, entidade: 'CM Fundão', presencas: '', dataReuniao: '', apresentacoes: '', contactoEntidade: '', contactoSoftinsa: '', emailsEnviados: '', estado: '', emQuePontoEsta: '' },
    { id: 4, entidade: 'CM Covilhã', presencas: '', dataReuniao: '', apresentacoes: '', contactoEntidade: '', contactoSoftinsa: '', emailsEnviados: '', estado: '', emQuePontoEsta: '' },
    { id: 5, entidade: 'CM Leiria', presencas: '', dataReuniao: '', apresentacoes: '', contactoEntidade: '', contactoSoftinsa: '', emailsEnviados: '', estado: '', emQuePontoEsta: '' },
    { id: 6, entidade: 'CM Vila Real', presencas: '', dataReuniao: '', apresentacoes: '', contactoEntidade: '', contactoSoftinsa: '', emailsEnviados: '', estado: '', emQuePontoEsta: '' },
    { id: 7, entidade: 'CM Castelo Branco', presencas: '', dataReuniao: '', apresentacoes: '', contactoEntidade: '', contactoSoftinsa: '', emailsEnviados: '', estado: '', emQuePontoEsta: '' },
    { id: 8, entidade: 'CM Portalegre', presencas: '', dataReuniao: '', apresentacoes: '', contactoEntidade: '', contactoSoftinsa: '', emailsEnviados: '', estado: '', emQuePontoEsta: '' },
    { id: 9, entidade: 'IP Portalegre', presencas: '', dataReuniao: '', apresentacoes: '', contactoEntidade: '', contactoSoftinsa: '', emailsEnviados: '', estado: '', emQuePontoEsta: '' },
    { id: 10, entidade: 'IP Castelo Branco', presencas: '', dataReuniao: '', apresentacoes: '', contactoEntidade: '', contactoSoftinsa: '', emailsEnviados: '', estado: '', emQuePontoEsta: '' },
    { id: 11, entidade: 'IP Leiria', presencas: '', dataReuniao: '', apresentacoes: '', contactoEntidade: '', contactoSoftinsa: '', emailsEnviados: '', estado: '', emQuePontoEsta: '' },
    { id: 12, entidade: 'UBI', presencas: '', dataReuniao: '', apresentacoes: '', contactoEntidade: '', contactoSoftinsa: '', emailsEnviados: '', estado: '', emQuePontoEsta: '' },
    { id: 13, entidade: 'IP Tomar', presencas: '', dataReuniao: 'A partir de 21/09/2026', apresentacoes: '', contactoEntidade: '', contactoSoftinsa: 'Nuno Oliveira', emailsEnviados: '', estado: 'Reunião Agendada', emQuePontoEsta: '' },
    { id: 14, entidade: 'IP Viseu', presencas: '', dataReuniao: '', apresentacoes: '', contactoEntidade: '', contactoSoftinsa: 'João Madeira', emailsEnviados: '', estado: '', emQuePontoEsta: '' }
  ];
}

// ===== RENDER TABLE =====
function renderTable() {
  const search = document.getElementById('searchInput').value.toLowerCase();
  const filterStatus = document.getElementById('filterStatus').value;
  const filterContacto = document.getElementById('filterContacto').value;

  let filtered = data.filter(r => {
    const matchSearch = !search || Object.values(r).some(v => String(v).toLowerCase().includes(search));
    const matchStatus = !filterStatus || r.estado === filterStatus;
    const matchContacto = !filterContacto || r.contactoSoftinsa === filterContacto;
    return matchSearch && matchStatus && matchContacto;
  });

  // Sort
  filtered.sort((a, b) => {
    let va = String(a[sortCol] || '').toLowerCase();
    let vb = String(b[sortCol] || '').toLowerCase();
    if (va < vb) return sortAsc ? -1 : 1;
    if (va > vb) return sortAsc ? 1 : -1;
    return 0;
  });

  const tbody = document.getElementById('tableBody');
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="10" class="no-data">Nenhum resultado encontrado.</td></tr>';
    updateStats();
    return;
  }

  tbody.innerHTML = filtered.map(r => `
    <tr>
      <td><strong>${esc(r.entidade)}</strong></td>
      <td style="white-space:pre-line;font-size:12px">${esc(r.presencas)}</td>
      <td>${esc(r.dataReuniao)}</td>
      <td style="white-space:pre-line;font-size:12px">${esc(r.apresentacoes)}</td>
      <td>${esc(r.contactoEntidade)}</td>
      <td>${r.contactoSoftinsa ? '<span class="badge badge-blue">'+esc(r.contactoSoftinsa)+'</span>' : ''}</td>
      <td>${r.emailsEnviados ? '<span class="badge badge-green">'+esc(r.emailsEnviados)+'</span>' : ''}</td>
      <td>${estadoBadge(r.estado)}</td>
      <td style="font-size:12px;max-width:180px">${esc(r.emQuePontoEsta)}</td>
      <td>
        <div class="actions">
          <button class="btn btn-blue btn-sm" onclick="editEntry(${r.id})">✏️</button>
          <button class="btn btn-red btn-sm" onclick="deleteEntry(${r.id})">🗑️</button>
        </div>
      </td>
    </tr>
  `).join('');

  updateStats();
}

// ===== STATS =====
function updateStats() {
  document.getElementById('stat-total').textContent = data.length;
  document.getElementById('stat-reuniao').textContent = data.filter(r => r.dataReuniao).length;
  document.getElementById('stat-email').textContent = data.filter(r => r.emailsEnviados).length;
  document.getElementById('stat-pendente').textContent = data.filter(r => r.estado === 'Pendente' || r.estado === 'Sem Resposta').length;
  document.getElementById('stat-concluido').textContent = data.filter(r => r.estado === 'Concluído').length;
}

// ===== HELPERS =====
function esc(str) {
  if (!str) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function estadoBadge(estado) {
  if (!estado) return '';
  const map = {
    'Em Curso': 'badge-orange',
    'Reunião Agendada': 'badge-blue',
    'Reunião Realizada': 'badge-green',
    'Proposta Enviada': 'badge-blue',
    'Concluído': 'badge-green',
    'Sem Resposta': 'badge-red',
    'Pendente': 'badge-grey'
  };
  const cls = map[estado] || 'badge-grey';
  return `<span class="badge ${cls}">${esc(estado)}</span>`;
}

function newId() {
  return data.length > 0 ? Math.max(...data.map(r => r.id)) + 1 : 1;
}

// ===== SORT =====
function sortBy(col) {
  if (sortCol === col) { sortAsc = !sortAsc; } else { sortCol = col; sortAsc = true; }
  renderTable();
}

// ===== MODAL =====
function openModal(id) {
  document.getElementById('editId').value = '';
  document.getElementById('modalTitle').textContent = '➕ Nova Entidade';
  ['entidade','dataReuniao','presencas','apresentacoes','contactoEntidade','contactoSoftinsa','emailsEnviados','estado','emQuePontoEsta'].forEach(f => {
    const el = document.getElementById('f-'+f);
    if (el) el.value = '';
  });
  document.getElementById('modalOverlay').classList.add('show');
}

function editEntry(id) {
  const r = data.find(x => x.id === id);
  if (!r) return;
  document.getElementById('editId').value = id;
  document.getElementById('modalTitle').textContent = '✏️ Editar Entidade';
  document.getElementById('f-entidade').value = r.entidade || '';
  document.getElementById('f-dataReuniao').value = r.dataReuniao || '';
  document.getElementById('f-presencas').value = r.presencas || '';
  document.getElementById('f-apresentacoes').value = r.apresentacoes || '';
  document.getElementById('f-contactoEntidade').value = r.contactoEntidade || '';
  document.getElementById('f-contactoSoftinsa').value = r.contactoSoftinsa || '';
  document.getElementById('f-emailsEnviados').value = r.emailsEnviados || '';
  document.getElementById('f-estado').value = r.estado || '';
  document.getElementById('f-emQuePontoEsta').value = r.emQuePontoEsta || '';
  document.getElementById('modalOverlay').classList.add('show');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('show');
}

function saveEntry() {
  const entidade = document.getElementById('f-entidade').value.trim();
  if (!entidade) { alert('O campo Entidade é obrigatório.'); return; }
  const id = document.getElementById('editId').value;
  const entry = {
    id: id ? parseInt(id) : newId(),
    entidade,
    dataReuniao: document.getElementById('f-dataReuniao').value,
    presencas: document.getElementById('f-presencas').value,
    apresentacoes: document.getElementById('f-apresentacoes').value,
    contactoEntidade: document.getElementById('f-contactoEntidade').value,
    contactoSoftinsa: document.getElementById('f-contactoSoftinsa').value,
    emailsEnviados: document.getElementById('f-emailsEnviados').value,
    estado: document.getElementById('f-estado').value,
    emQuePontoEsta: document.getElementById('f-emQuePontoEsta').value
  };
  if (id) {
    const idx = data.findIndex(x => x.id === parseInt(id));
    if (idx >= 0) data[idx] = entry;
  } else {
    data.push(entry);
  }
  saveData();
  renderTable();
  closeModal();
  showToast(id ? '✅ Entidade atualizada!' : '✅ Entidade adicionada!');
}

function deleteEntry(id) {
  if (!confirm('Eliminar esta entidade?')) return;
  data = data.filter(x => x.id !== id);
  saveData();
  renderTable();
  showToast('🗑️ Entidade eliminada.');
}

function clearAll() {
  if (!confirm('Limpar TODOS os dados? Esta ação não pode ser desfeita.')) return;
  data = [];
  saveData();
  renderTable();
  showToast('🗑️ Todos os dados foram limpos.');
}

// ===== IMPORT CSV =====
function openImport() {
  document.getElementById('importOverlay').classList.add('show');
  document.getElementById('importPreview').innerHTML = '';
  document.getElementById('btnConfirmImport').style.display = 'none';
  document.getElementById('csvInput').value = '';
  pendingImport = [];
}

function closeImport() {
  document.getElementById('importOverlay').classList.remove('show');
}

function handleCSV(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    const text = e.target.result;
    pendingImport = parseCSV(text);
    showImportPreview(pendingImport);
  };
  reader.readAsText(file, 'UTF-8');
}

function parseCSV(text) {
  const lines = text.split(/\r?\n/).filter(l => l.trim());
  if (lines.length < 2) return [];
  const headers = lines[0].split(';').map(h => h.trim().replace(/^"|"$/g,''));
  const colMap = {
    'Entidade': 'entidade',
    'Presencas': 'presencas',
    'Presenças': 'presencas',
    'Data Reuniao': 'dataReuniao',
    'Data Reunião': 'dataReuniao',
    'Apresentacoes': 'apresentacoes',
    'Apresentações': 'apresentacoes',
    'Contacto Entidade': 'contactoEntidade',
    'Contacto Softinsa': 'contactoSoftinsa',
    'Emails Enviados': 'emailsEnviados',
    'Estado': 'estado',
    'Em que ponto esta': 'emQuePontoEsta',
    'Em que ponto está': 'emQuePontoEsta'
  };
  const rows = [];
  let nextId = data.length > 0 ? Math.max(...data.map(r => r.id)) + 1 : 1;
  for (let i = 1; i < lines.length; i++) {
    const vals = lines[i].split(';').map(v => v.trim().replace(/^"|"$/g,''));
    const row = { id: nextId++, entidade:'', presencas:'', dataReuniao:'', apresentacoes:'', contactoEntidade:'', contactoSoftinsa:'', emailsEnviados:'', estado:'', emQuePontoEsta:'' };
    headers.forEach((h, idx) => {
      const key = colMap[h];
      if (key) row[key] = vals[idx] || '';
    });
    if (row.entidade) rows.push(row);
  }
  return rows;
}

function showImportPreview(rows) {
  const div = document.getElementById('importPreview');
  if (rows.length === 0) {
    div.innerHTML = '<p style="color:#c0392b;font-size:13px;">Nenhuma linha válida encontrada. Verifique o formato do CSV (separador ";").</p>';
    return;
  }
  div.innerHTML = '<p style="color:#27ae60;font-size:13px;margin-bottom:8px;">✅ <strong>'+rows.length+' linha(s) encontrada(s)</strong> prontas a importar.</p>' +
    '<div style="max-height:160px;overflow-y:auto;border:1px solid #dde;border-radius:7px;padding:8px;background:#f8f9ff;font-size:12px;">' +
    rows.map(r => '<div style="padding:3px 0;border-bottom:1px solid #eee;">'+esc(r.entidade)+'</div>').join('') +
    '</div>';
  document.getElementById('btnConfirmImport').style.display = 'inline-flex';
}

function confirmImport() {
  if (pendingImport.length === 0) return;
  pendingImport.forEach(r => {
    const existing = data.findIndex(x => x.entidade.toLowerCase() === r.entidade.toLowerCase());
    if (existing >= 0) {
      // Update existing, preserve id
      r.id = data[existing].id;
      data[existing] = r;
    } else {
      data.push(r);
    }
  });
  saveData();
  renderTable();
  closeImport();
  showToast('✅ ' + pendingImport.length + ' entidade(s) importada(s) com sucesso!');
  pendingImport = [];
}

// ===== EXPORT EXCEL =====
function exportExcel() {
  if (data.length === 0) { showToast('⚠️ Sem dados para exportar.'); return; }
  const headers = ['Entidade','Presenças','Data Reunião','Apresentações','Contacto Entidade','Contacto Softinsa','Emails Enviados','Estado','Em que ponto está'];
  const keys = ['entidade','presencas','dataReuniao','apresentacoes','contactoEntidade','contactoSoftinsa','emailsEnviados','estado','emQuePontoEsta'];
  let csv = headers.join(';') + '\n';
  data.forEach(r => {
    csv += keys.map(k => '"' + String(r[k]||'').replace(/"/g,'""') + '"').join(';') + '\n';
  });
  const bom = '\uFEFF';
  const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ContractHub_Export_' + new Date().toISOString().slice(0,10) + '.csv';
  a.click();
  URL.revokeObjectURL(url);
  showToast('📤 Ficheiro exportado com sucesso!');
}

// ===== TOAST =====
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// ===== INIT =====
window.addEventListener('DOMContentLoaded', loadData);
