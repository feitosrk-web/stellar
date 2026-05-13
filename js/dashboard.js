(function () {
  const STORAGE_DONE_KEY = 'stellar_dashboard_completed';
  const STORAGE_COLUMNS_KEY = 'stellar_dashboard_visible_columns';
  const PAGE_SIZE = 30;
  const CORE_COLUMNS = [
    'Prioridade',
    'Programa',
    'Tipo_Documental',
    'Acao_Recomendada',
    'Arquivo_Atual',
    'Destino_Recomendado'
  ];

  let user = null;
  let initialized = false;
  let rows = [];
  let columns = [];
  let visibleColumns = [];
  let filters = {};
  let filteredCache = [];
  let renderedCount = 0;
  let completed = readCompleted();

  const $ = id => document.getElementById(id);

  function clean(value) {
    return String(value ?? '').replace(/\uFEFF/g, '').trim().replace(/\s+/g, ' ');
  }

  function normalizeHeader(value) {
    return clean(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  function escapeHTML(value) {
    return window.StellarUI.escapeHTML(value);
  }

  function readCompleted() {
    try {
      const stored = sessionStorage.getItem(STORAGE_DONE_KEY) || localStorage.getItem(STORAGE_DONE_KEY) || '[]';
      return new Set(JSON.parse(stored));
    } catch {
      return new Set();
    }
  }

  function saveCompleted() {
    sessionStorage.setItem(STORAGE_DONE_KEY, JSON.stringify([...completed]));
  }

  function stableRowId(row, index) {
    const source = [row.Arquivo_Atual, row.Caminho_Atual_Completo, row.Destino_Recomendado, row.Nome_Recomendado, row.Aba, index]
      .filter(Boolean)
      .join('|');

    let hash = 0;
    for (let i = 0; i < source.length; i += 1) {
      hash = ((hash << 5) - hash) + source.charCodeAt(i);
      hash |= 0;
    }

    return `file_${index}_${Math.abs(hash)}`;
  }

  function normalizeRows(data) {
    return data
      .map(item => {
        const output = {};
        Object.entries(item || {}).forEach(([key, value]) => {
          output[clean(key)] = clean(value);
        });
        return output;
      })
      .filter(item => Object.values(item).some(Boolean))
      .map((item, index) => ({ ...item, __id: stableRowId(item, index) }));
  }

  function orderedColumnsFromRows(dataRows) {
    const seen = new Set();
    const discovered = [];

    dataRows.forEach(row => {
      Object.keys(row).forEach(key => {
        if (key === '__id' || seen.has(key)) return;
        seen.add(key);
        discovered.push(key);
      });
    });

    const core = CORE_COLUMNS.filter(column => seen.has(column));
    const rest = discovered.filter(column => !CORE_COLUMNS.includes(column));
    return [...core, ...rest];
  }

  function defaultVisibleColumns(allColumns) {
    const core = CORE_COLUMNS.filter(column => allColumns.includes(column));
    return core.length ? core : allColumns.slice(0, 8);
  }

  function loadVisibleColumns(allColumns) {
    let saved = null;
    try {
      const stored = sessionStorage.getItem(STORAGE_COLUMNS_KEY) || localStorage.getItem(STORAGE_COLUMNS_KEY) || 'null';
      saved = JSON.parse(stored);
    } catch {
      saved = null;
    }

    if (Array.isArray(saved)) {
      const valid = saved.filter(column => allColumns.includes(column));
      if (valid.length) return valid;
    }
    return defaultVisibleColumns(allColumns);
  }

  function saveVisibleColumns() {
    sessionStorage.setItem(STORAGE_COLUMNS_KEY, JSON.stringify(visibleColumns));
  }

  async function activateRows(rawRows, fileName, sheetCount = 1) {
    rows = normalizeRows(rawRows);
    columns = orderedColumnsFromRows(rows);
    visibleColumns = loadVisibleColumns(columns);
    filters = {};
    completed.clear();
    saveCompleted();

    if (!rows.length) {
      resetViewState();
      alert('O arquivo foi lido, mas nenhum registro utilizável foi encontrado.');
      return;
    }

    window.StellarState?.markDashboardImported?.();

    await window.StellarDB.addHistory({
      userEmail: user.email,
      module: 'Dashboard',
      fileName,
      rows: rows.length,
      sheets: sheetCount
    });
    window.StellarUI.refreshHistory();
    window.StellarUI.refreshDatabaseView?.();

    render(true);
  }

  function parseCSV(file) {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      delimiter: '',
      transformHeader: header => clean(header),
      complete: async results => {
        await activateRows(results.data || [], file.name, 1);
      },
      error: error => {
        console.error(error);
        alert('Não foi possível ler o CSV.');
        render(false);
      }
    });
  }

  function parseWorkbook(file) {
    if (!window.XLSX) {
      alert('A biblioteca XLSX ainda não carregou. Tente novamente em alguns segundos.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async event => {
      try {
        const workbook = XLSX.read(event.target.result, { type: 'array', cellDates: true });
        const useSheetLabel = workbook.SheetNames.length > 1;
        const workbookRows = workbook.SheetNames.flatMap(sheetName => {
          const sheetRows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '', raw: false });
          return useSheetLabel ? sheetRows.map(row => ({ Aba: sheetName, ...row })) : sheetRows;
        });

        await activateRows(workbookRows, file.name, workbook.SheetNames.length);
      } catch (error) {
        console.error(error);
        alert('Não foi possível ler o XLSX.');
        render(false);
      }
    };
    reader.readAsArrayBuffer(file);
  }

  function readImportFile(file) {
    const extension = file.name.split('.').pop().toLowerCase();
    $('resultInfo').textContent = 'Recebendo transmissão de dados...';

    if (extension === 'csv') {
      parseCSV(file);
      return;
    }

    if (['xlsx', 'xls'].includes(extension)) {
      parseWorkbook(file);
      return;
    }

    alert('Formato não reconhecido. Importe um arquivo CSV, XLS ou XLSX.');
    render(false);
  }

  function uniqueValues(column) {
    return [...new Set(rows.map(row => clean(row[column])).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'pt-BR'))
      .slice(0, 200);
  }

  function priorityClass(value) {
    const normalized = normalizeHeader(value);
    if (normalized.includes('alta')) return 'priority-alta';
    if (normalized.includes('media')) return 'priority-media';
    if (normalized.includes('baixa')) return 'priority-baixa';
    return '';
  }

  function renderCell(column, value) {
    if (column === 'Prioridade') {
      return `<span class="priority-pill ${priorityClass(value)}">${escapeHTML(value || '-')}</span>`;
    }

    return `<div class="cell-text" title="${escapeHTML(value)}">${escapeHTML(value || '-')}</div>`;
  }

  function renderHeader() {
    $('tableHead').innerHTML = `
      <tr>
        <th class="status-col">Status</th>
        ${visibleColumns.map(column => `
          <th>
            <div>${escapeHTML(column)}</div>
            <select class="filter-input" data-filter="${escapeHTML(column)}">
              <option value="">Todos</option>
              ${uniqueValues(column).map(value => `<option value="${escapeHTML(value)}" ${filters[column] === value ? 'selected' : ''}>${escapeHTML(value)}</option>`).join('')}
            </select>
          </th>
        `).join('')}
      </tr>
    `;

    $('tableHead').querySelectorAll('[data-filter]').forEach(input => {
      input.addEventListener('change', event => {
        filters[event.target.dataset.filter] = event.target.value;
        renderBody(true);
      });
    });
  }

  function getFilteredRows() {
    const search = clean($('globalSearch').value).toLowerCase();

    return rows.filter(row => {
      const matchesSearch = !search || columns.some(column => clean(row[column]).toLowerCase().includes(search));
      const matchesFilters = Object.entries(filters).every(([column, value]) => !value || clean(row[column]) === value);
      return matchesSearch && matchesFilters;
    });
  }

  function rowTemplate(row) {
    const isDone = completed.has(row.__id);

    return `
      <tr class="${isDone ? 'completed-row' : ''}" data-row-id="${row.__id}">
        <td class="status-col">
          <button class="check-btn" data-check="${row.__id}" title="${isDone ? 'Marcar pendente' : 'Concluir'}">${isDone ? '*' : 'o'}</button>
        </td>
        ${visibleColumns.map(column => `<td>${renderCell(column, row[column])}</td>`).join('')}
      </tr>
    `;
  }

  function bindCheckButtons() {
    $('tableBody').querySelectorAll('.check-btn:not([data-bound])').forEach(button => {
      button.dataset.bound = 'true';
      button.addEventListener('click', () => {
        if (completed.has(button.dataset.check)) completed.delete(button.dataset.check);
        else completed.add(button.dataset.check);

        saveCompleted();
        renderBody(true);
        updateCounters();
      });
    });
  }

  function renderBody(reset = true) {
    if (reset) {
      filteredCache = getFilteredRows();
      renderedCount = 0;
      $('tableBody').innerHTML = '';
      $('tableScroll').scrollTop = 0;
    }

    if (!filteredCache.length) {
      $('tableBody').innerHTML = `<tr><td colspan="${visibleColumns.length + 1}" class="empty-cell">Nenhum arquivo encontrado para os filtros atuais.</td></tr>`;
      $('lazySentinel').classList.add('hidden');
      $('resultInfo').textContent = `0 de ${rows.length} arquivo(s) exibido(s).`;
      return;
    }

    const nextRows = filteredCache.slice(renderedCount, renderedCount + PAGE_SIZE);
    $('tableBody').insertAdjacentHTML('beforeend', nextRows.map(rowTemplate).join(''));
    renderedCount += nextRows.length;
    $('lazySentinel').classList.toggle('hidden', renderedCount >= filteredCache.length);
    $('resultInfo').textContent = `${filteredCache.length} de ${rows.length} arquivo(s) filtrado(s). Exibindo ${renderedCount}.`;
    bindCheckButtons();
  }

  function updateCounters() {
    const validIds = new Set(rows.map(row => row.__id));
    completed = new Set([...completed].filter(id => validIds.has(id)));
    saveCompleted();
    $('totalCount').textContent = rows.length;
    $('migratedCount').textContent = completed.size;
    $('remainingCount').textContent = Math.max(rows.length - completed.size, 0);
  }

  function renderColumnManager() {
    $('columnVisibilityList').innerHTML = columns.map(column => `
      <label class="column-toggle glass-lite">
        <input type="checkbox" value="${escapeHTML(column)}" ${visibleColumns.includes(column) ? 'checked' : ''}>
        <span>${escapeHTML(column)}</span>
      </label>
    `).join('');

    $('columnVisibilityList').querySelectorAll('input').forEach(input => {
      input.addEventListener('change', () => {
        visibleColumns = [...$('columnVisibilityList').querySelectorAll('input:checked')].map(item => item.value);
        if (!visibleColumns.length) visibleColumns = defaultVisibleColumns(columns);
        saveVisibleColumns();
        renderHeader();
        renderBody(true);
      });
    });
  }

  function setActiveControls(hasData) {
    ['toggleColumnsButton', 'clearChecksButton', 'downloadPdfButton'].forEach(id => {
      $(id).classList.toggle('hidden', !hasData);
    });

    $('globalSearch').closest('.search-box').classList.toggle('hidden', !hasData);
  }

  function animateReveal() {
    const targets = [
      document.querySelector('#dashboardView .metric-grid'),
      $('tableShell')
    ].filter(Boolean);

    targets.forEach(target => {
      target.classList.remove('dashboard-reveal');
      void target.offsetWidth;
      target.classList.add('dashboard-reveal');
    });
  }

  function render(animate = false) {
    const hasData = rows.length > 0;
    setActiveControls(hasData);
    $('emptyState').classList.toggle('hidden', hasData);
    $('tableShell').classList.toggle('hidden', !hasData);

    if (!hasData) {
      $('columnManager').classList.add('hidden');
      $('tableHead').innerHTML = '';
      $('tableBody').innerHTML = '';
      $('lazySentinel').classList.add('hidden');
      $('resultInfo').textContent = 'Aguardando importação de dados.';
      updateCounters();
      window.StellarState?.markDashboardWaiting?.();
      return;
    }

    renderColumnManager();
    renderHeader();
    renderBody(true);
    updateCounters();
    if (animate) animateReveal();
  }

  function exportCompletedReport() {
    const doneRows = rows.filter(row => completed.has(row.__id));
    if (!doneRows.length) {
      alert('Nenhum arquivo concluído para relatório.');
      return;
    }

    const csv = Papa.unparse(doneRows.map(row => {
      const out = {};
      visibleColumns.forEach(column => {
        out[column] = row[column] || '';
      });
      return out;
    }));

    downloadBlob(csv, `relatorio_concluidos_${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8');
  }

  function downloadBlob(content, fileName, type) {
    const blob = content instanceof Blob ? content : new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function resetViewState() {
    rows = [];
    columns = [];
    visibleColumns = [];
    filters = {};
    filteredCache = [];
    renderedCount = 0;
    completed.clear();
    $('globalSearch').value = '';
    saveCompleted();
  }

  function resetSession() {
    resetViewState();
    window.StellarState?.clearDashboardCache?.();
    render(false);
  }

  function bindEvents() {
    $('csvInput').addEventListener('change', event => {
      const file = event.target.files[0];
      if (!file) return;
      readImportFile(file);
      event.target.value = '';
    });

    $('globalSearch').addEventListener('input', () => renderBody(true));
    $('toggleColumnsButton').addEventListener('click', () => $('columnManager').classList.toggle('hidden'));
    $('showAllColumnsButton').addEventListener('click', () => {
      visibleColumns = [...columns];
      saveVisibleColumns();
      renderColumnManager();
      renderHeader();
      renderBody(true);
    });
    $('clearChecksButton').addEventListener('click', () => {
      completed.clear();
      sessionStorage.removeItem(STORAGE_DONE_KEY);
      renderBody(true);
      updateCounters();
    });
    $('downloadPdfButton').addEventListener('click', exportCompletedReport);
    $('tableScroll').addEventListener('scroll', () => {
      const nearBottom = $('tableScroll').scrollTop + $('tableScroll').clientHeight >= $('tableScroll').scrollHeight - 160;
      if (nearBottom && renderedCount < filteredCache.length) renderBody(false);
    });
  }

  function init(currentUser) {
    user = currentUser;
    if (!initialized) {
      initialized = true;
      bindEvents();
    }

    resetViewState();
    render(false);
  }

  window.StellarDashboard = { init, resetSession };
})();
