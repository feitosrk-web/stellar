(function () {
  const PAGE_SIZE = 60;

  let user = null;
  let initialized = false;
  let workbookTabs = [];
  let activeTabId = null;
  let filters = {};
  let filteredCache = [];
  let renderedCount = 0;
  let editingCell = null;
  let selectedRows = new Set();

  const $ = id => document.getElementById(id);

  function clean(value) {
    return String(value ?? '').replace(/\uFEFF/g, '').trim().replace(/\s+/g, ' ');
  }

  function escapeHTML(value) {
    return window.StellarUI.escapeHTML(value);
  }

  function activeTab() {
    return workbookTabs.find(tab => tab.id === activeTabId) || workbookTabs[0] || null;
  }

  function normalizeSheetRows(rawRows) {
    const headerIndex = rawRows.findIndex(row => row.some(cell => clean(cell)));
    const headerSource = headerIndex >= 0 ? rawRows[headerIndex] : [];
    const headers = headerSource.map((cell, index) => clean(cell) || `Coluna_${index + 1}`);
    const seen = new Map();
    const uniqueHeaders = headers.map(header => {
      const count = seen.get(header) || 0;
      seen.set(header, count + 1);
      return count ? `${header}_${count + 1}` : header;
    });

    const rows = rawRows.slice(Math.max(headerIndex + 1, 1))
      .map(raw => {
        const row = { __id: window.StellarDB.uid('sheet_row') };
        uniqueHeaders.forEach((header, index) => {
          row[header] = clean(raw[index]);
        });
        return row;
      })
      .filter(row => uniqueHeaders.some(header => clean(row[header])));

    return { columns: uniqueHeaders, rows };
  }

  function createTab(name, rawRows) {
    const normalized = normalizeSheetRows(rawRows);
    return {
      id: window.StellarDB.uid('tab'),
      name,
      columns: normalized.columns,
      rows: normalized.rows
    };
  }

  async function readFile(file) {
    const extension = file.name.split('.').pop().toLowerCase();
    selectedRows.clear();

    if (extension === 'csv') {
      Papa.parse(file, {
        skipEmptyLines: false,
        delimiter: '',
        complete: async results => {
          workbookTabs = [createTab(file.name.replace(/\.csv$/i, ''), results.data || [])];
          activeTabId = workbookTabs[0].id;
          filters = {};
          await logHistory(file.name);
          renderAll(true);
        },
        error: error => {
          console.error(error);
          alert('Não foi possível ler o CSV.');
        }
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = async event => {
      try {
        const workbook = XLSX.read(event.target.result, { type: 'array', cellDates: true });
        workbookTabs = workbook.SheetNames.map(name => {
          const rows = XLSX.utils.sheet_to_json(workbook.Sheets[name], { header: 1, defval: '', raw: false });
          return createTab(name, rows);
        }).filter(tab => tab.columns.length);

        activeTabId = workbookTabs[0]?.id || null;
        filters = {};
        await logHistory(file.name);
        renderAll(true);
      } catch (error) {
        console.error(error);
        alert('Não foi possível ler o XLSX.');
      }
    };
    reader.readAsArrayBuffer(file);
  }

  async function logHistory(fileName) {
    const rows = workbookTabs.reduce((sum, tab) => sum + tab.rows.length, 0);
    await window.StellarDB.addHistory({
      userEmail: user.email,
      module: 'Sheets Lab',
      fileName,
      sheets: workbookTabs.length,
      rows
    });
    window.StellarUI.refreshHistory();
    window.StellarUI.refreshDatabaseView?.();
  }

  function countEmptyCells(tab) {
    if (!tab) return 0;
    return tab.rows.reduce((total, row) => total + tab.columns.filter(column => !clean(row[column])).length, 0);
  }

  function getFilteredRows(tab) {
    const globalSearch = clean($('sheetsGlobalSearch').value).toLowerCase();

    return tab.rows.filter(row => {
      const matchesGlobal = !globalSearch || tab.columns.some(column => clean(row[column]).toLowerCase().includes(globalSearch));
      const matchesFilters = Object.entries(filters).every(([column, value]) => {
        return !value || clean(row[column]).toLowerCase().includes(value.toLowerCase());
      });
      return matchesGlobal && matchesFilters;
    });
  }

  function uniqueValues(tab, column) {
    return [...new Set(tab.rows.map(row => clean(row[column])).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b))
      .slice(0, 120);
  }

  function renderTabs() {
    $('sheetTabs').innerHTML = workbookTabs.map(tab => `
      <button class="sheet-tab ${tab.id === activeTabId ? 'active' : ''}" data-tab="${tab.id}">
        ${escapeHTML(tab.name)}
      </button>
    `).join('');

    $('sheetTabs').querySelectorAll('[data-tab]').forEach(button => {
      button.addEventListener('click', () => {
        activeTabId = button.dataset.tab;
        filters = {};
        renderAll(true);
      });
    });
  }

  function renderHeader(tab) {
    $('sheetsTableHead').innerHTML = `
      <tr>
        <th class="select-col">
          <input class="row-select" type="checkbox" data-select-all-sheets-rows="true" title="Selecionar linhas filtradas">
        </th>
        ${tab.columns.map(column => `
          <th>
            <div>${escapeHTML(column)}</div>
            <div class="filter-tools">
              <input class="filter-input" data-sheet-filter="${escapeHTML(column)}" value="${escapeHTML(filters[column] || '')}" placeholder="Filtrar..." />
              <button class="funnel-btn" data-funnel="${escapeHTML(column)}" title="Valores únicos">▽</button>
              <div class="filter-menu glass hidden" data-filter-menu="${escapeHTML(column)}">
                <button data-filter-value="" data-filter-column="${escapeHTML(column)}">Todos</button>
                ${uniqueValues(tab, column).map(value => `
                  <button data-filter-value="${escapeHTML(value)}" data-filter-column="${escapeHTML(column)}">${escapeHTML(value)}</button>
                `).join('')}
              </div>
            </div>
          </th>
        `).join('')}
      </tr>
    `;

    $('sheetsTableHead').querySelectorAll('[data-sheet-filter]').forEach(input => {
      input.addEventListener('input', event => {
        filters[event.target.dataset.sheetFilter] = event.target.value;
        renderRows(true);
      });
    });

    $('sheetsTableHead').querySelectorAll('[data-funnel]').forEach(button => {
      button.addEventListener('click', event => {
        event.stopPropagation();
        const column = button.dataset.funnel;
        document.querySelectorAll('.filter-menu').forEach(menu => {
          if (menu.dataset.filterMenu !== column) menu.classList.add('hidden');
        });
        document.querySelector(`[data-filter-menu="${CSS.escape(column)}"]`)?.classList.toggle('hidden');
      });
    });

    $('sheetsTableHead').querySelectorAll('[data-filter-value]').forEach(button => {
      button.addEventListener('click', event => {
        event.stopPropagation();
        const column = button.dataset.filterColumn;
        filters[column] = button.dataset.filterValue;
        renderAll(true);
      });
    });

    $('sheetsTableHead').querySelector('[data-select-all-sheets-rows]').addEventListener('change', event => {
      const tab = activeTab();
      const rows = getFilteredRows(tab);
      rows.forEach(row => {
        if (event.target.checked) selectedRows.add(row.__id);
        else selectedRows.delete(row.__id);
      });
      renderRows(true);
    });
  }

  function renderRows(reset = true) {
    const tab = activeTab();
    if (!tab) return;

    if (reset) {
      filteredCache = getFilteredRows(tab);
      renderedCount = 0;
      $('sheetsTableBody').innerHTML = '';
      $('sheetsTableScroll').scrollTop = 0;
    }

    if (!filteredCache.length) {
      $('sheetsTableBody').innerHTML = `<tr><td colspan="${tab.columns.length + 1}" class="empty-cell">Nenhuma linha encontrada.</td></tr>`;
      $('sheetsLazySentinel').classList.add('hidden');
      return;
    }

    const nextRows = filteredCache.slice(renderedCount, renderedCount + PAGE_SIZE);
    $('sheetsTableBody').insertAdjacentHTML('beforeend', nextRows.map(row => `
      <tr data-row-id="${row.__id}">
        <td class="select-col">
          <input class="row-select" type="checkbox" data-row-select="${row.__id}" ${selectedRows.has(row.__id) ? 'checked' : ''}>
        </td>
        ${tab.columns.map(column => {
          const value = clean(row[column]);
          return `
            <td class="editable-cell ${value ? '' : 'empty-cell'}" data-row="${row.__id}" data-column="${escapeHTML(column)}">
              <div class="cell-text" title="${escapeHTML(value)}">${escapeHTML(value || 'VAZIO')}</div>
            </td>
          `;
        }).join('')}
      </tr>
    `).join(''));

    renderedCount += nextRows.length;
    $('sheetsLazySentinel').classList.toggle('hidden', renderedCount >= filteredCache.length);
    bindEditableCells();
    bindRowSelectors();
  }

  function renderMetrics(tab) {
    $('sheetsRowsCount').textContent = tab ? tab.rows.length : 0;
    $('sheetsColumnsCount').textContent = tab ? tab.columns.length : 0;
    $('sheetsEmptyCount').textContent = countEmptyCells(tab);
    $('sheetsInfo').textContent = tab
      ? `${tab.name}: ${tab.rows.length} linha(s), ${tab.columns.length} coluna(s), ${workbookTabs.length} aba(s). ${selectedRows.size} selecionada(s).`
      : 'Carregue um CSV ou XLSX para iniciar.';
  }

  function renderAll(reset = true) {
    const tab = activeTab();
    const hasData = Boolean(tab);

    $('sheetsEmptyState').classList.toggle('hidden', hasData);
    $('sheetsTableShell').classList.toggle('hidden', !hasData);
    renderTabs();
    renderMetrics(tab);

    if (!hasData) {
      $('sheetsTableHead').innerHTML = '';
      $('sheetsTableBody').innerHTML = '';
      return;
    }

    renderHeader(tab);
    renderRows(reset);
  }

  function bindEditableCells() {
    $('sheetsTableBody').querySelectorAll('.editable-cell:not([data-bound])').forEach(cell => {
      cell.dataset.bound = 'true';
      cell.addEventListener('click', event => openCellEditor(cell, event));
    });
  }

  function bindRowSelectors() {
    $('sheetsTableBody').querySelectorAll('[data-row-select]:not([data-bound])').forEach(input => {
      input.dataset.bound = 'true';
      input.addEventListener('click', event => event.stopPropagation());
      input.addEventListener('change', () => {
        if (input.checked) selectedRows.add(input.dataset.rowSelect);
        else selectedRows.delete(input.dataset.rowSelect);
        renderMetrics(activeTab());
      });
    });
  }

  function openCellEditor(cell, event) {
    const tab = activeTab();
    const row = tab.rows.find(item => item.__id === cell.dataset.row);
    if (!row) return;

    editingCell = { rowId: row.__id, column: cell.dataset.column };
    const editor = $('cellEditor');
    const input = $('cellEditorInput');
    input.value = clean(row[editingCell.column]);
    editor.style.left = `${Math.min(event.clientX, innerWidth - 380)}px`;
    editor.style.top = `${Math.min(event.clientY + 16, innerHeight - 220)}px`;
    editor.classList.remove('hidden');
    input.focus();
  }

  function saveCellEdit() {
    const tab = activeTab();
    if (!tab || !editingCell) return;

    const row = tab.rows.find(item => item.__id === editingCell.rowId);
    if (row) row[editingCell.column] = clean($('cellEditorInput').value);

    closeCellEditor();
    renderAll(true);
  }

  function closeCellEditor() {
    editingCell = null;
    $('cellEditor').classList.add('hidden');
  }

  function toTitleCase(value) {
    return clean(value).toLowerCase().replace(/(^|\s|[-'`])(\p{L})/gu, (_, separator, letter) => separator + letter.toUpperCase());
  }

  function onlyDigits(value) {
    return clean(value).replace(/\D/g, '');
  }

  function formatCPF(value) {
    const digits = onlyDigits(value).slice(0, 11);
    return digits.length === 11 ? digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : clean(value);
  }

  function formatPhone(value) {
    const digits = onlyDigits(value).slice(0, 11);
    if (digits.length < 10) return clean(value);
    if (digits.length === 10) return digits.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    return digits.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  }

  function formatDateBR(value) {
    const text = clean(value);
    if (!text) return '';

    const br = text.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/);
    if (br) {
      const year = br[3].length === 2 ? `20${br[3]}` : br[3];
      return `${br[1].padStart(2, '0')}/${br[2].padStart(2, '0')}/${year}`;
    }

    const iso = text.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})/);
    if (iso) return `${iso[3].padStart(2, '0')}/${iso[2].padStart(2, '0')}/${iso[1]}`;

    const parsed = new Date(text);
    return Number.isNaN(parsed.getTime()) ? text : parsed.toLocaleDateString('pt-BR');
  }

  function applyAction() {
    const action = $('sheetsActionSelect').value;
    const tab = activeTab();
    if (!action || !tab) return;

    const transforms = {
      upper: value => clean(value).toUpperCase(),
      lower: value => clean(value).toLowerCase(),
      capitalized: toTitleCase,
      cpf: formatCPF,
      phone: formatPhone,
      date: formatDateBR
    };

    const targetRows = selectedRows.size
      ? tab.rows.filter(row => selectedRows.has(row.__id))
      : getFilteredRows(tab);

    const targetIds = new Set(targetRows.map(row => row.__id));
    tab.rows = tab.rows.map(row => {
      if (!targetIds.has(row.__id)) return row;
      const next = { ...row };
      tab.columns.forEach(column => {
        const value = clean(next[column]);
        next[column] = value ? transforms[action](value) : '';
      });
      return next;
    });

    renderAll(true);
  }

  function getRowsForExport(tab) {
    const selected = tab.rows.filter(row => selectedRows.has(row.__id));
    return selected.length ? selected : getFilteredRows(tab);
  }

  function rowsToObjects(tab, rows) {
    return rows.map(row => {
      const output = {};
      tab.columns.forEach(column => {
        output[column] = clean(row[column]);
      });
      return output;
    });
  }

  async function exportXlsx() {
    const tab = activeTab();
    if (!tab) {
      alert('Carregue uma planilha antes de exportar.');
      return;
    }

    if (!window.ExcelJS) {
      alert('Biblioteca ExcelJS ainda não carregou.');
      return;
    }

    const rows = getRowsForExport(tab);
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(tab.name.slice(0, 31) || 'Sheet');
    worksheet.addRow(tab.columns);
    rows.forEach(row => worksheet.addRow(tab.columns.map(column => clean(row[column]))));

    worksheet.getRow(1).eachCell(cell => {
      cell.font = { bold: true, color: { argb: 'FF67E8F9' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF090B16' } };
    });

    worksheet.eachRow((excelRow, rowNumber) => {
      excelRow.eachCell({ includeEmpty: true }, cell => {
        const value = clean(cell.value);
        cell.alignment = { vertical: 'top', wrapText: true };
        cell.border = {
          bottom: { style: 'thin', color: { argb: 'FF374151' } },
          right: { style: 'thin', color: { argb: 'FF374151' } }
        };
        if (rowNumber > 1 && !value) {
          cell.value = '';
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F2937' } };
          cell.font = { color: { argb: 'FFE5E7EB' } };
        }
      });
    });

    tab.columns.forEach((column, index) => {
      const maxLength = Math.max(clean(column).length, ...rows.slice(0, 400).map(row => clean(row[column]).length));
      worksheet.getColumn(index + 1).width = Math.min(Math.max(maxLength + 3, 14), 42);
    });

    const buffer = await workbook.xlsx.writeBuffer();
    downloadBlob(new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `${tab.name}_${dateStamp()}.xlsx`);
  }

  function exportCsv() {
    const tab = activeTab();
    if (!tab) {
      alert('Carregue uma planilha antes de exportar.');
      return;
    }

    const rows = getRowsForExport(tab);
    downloadBlob(Papa.unparse(rowsToObjects(tab, rows)), `${tab.name}_${dateStamp()}.csv`, 'text/csv;charset=utf-8');
  }

  function exportPdf() {
    const tab = activeTab();
    if (!tab) {
      alert('Carregue uma planilha antes de exportar.');
      return;
    }

    if (!window.jspdf?.jsPDF) {
      alert('Biblioteca jsPDF ainda não carregou.');
      return;
    }

    const rows = getRowsForExport(tab);
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
    const body = rows.map(row => tab.columns.map(column => clean(row[column])));

    doc.setFillColor(5, 5, 5);
    doc.rect(0, 0, doc.internal.pageSize.getWidth(), 78, 'F');
    doc.setTextColor(103, 232, 249);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text(`Stellar OS - ${tab.name}`, 36, 34);
    doc.setTextColor(210, 220, 240);
    doc.setFontSize(9);
    doc.text(`${rows.length} linha(s) exportada(s)`, 36, 54);

    doc.autoTable({
      startY: 92,
      head: [tab.columns],
      body,
      styles: { fontSize: 7, cellPadding: 5, overflow: 'linebreak', valign: 'top' },
      headStyles: { fillColor: [9, 11, 22], textColor: [103, 232, 249] },
      margin: { left: 24, right: 24 }
    });

    doc.save(`${tab.name}_${dateStamp()}.pdf`);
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

  function dateStamp() {
    return new Date().toISOString().slice(0, 10);
  }

  function closeFloatingMenus(event) {
    if (!event.target.closest('.filter-tools')) {
      document.querySelectorAll('.filter-menu').forEach(menu => menu.classList.add('hidden'));
    }
    if (!event.target.closest('.export-menu')) {
      $('exportMenuList').classList.add('hidden');
    }
  }

  function bindEvents() {
    $('sheetsInput').addEventListener('change', event => {
      const file = event.target.files[0];
      if (!file) return;
      readFile(file);
      event.target.value = '';
    });

    $('sheetsGlobalSearch').addEventListener('input', () => renderRows(true));
    $('sheetsTableScroll').addEventListener('scroll', () => {
      const scroll = $('sheetsTableScroll');
      const nearBottom = scroll.scrollTop + scroll.clientHeight >= scroll.scrollHeight - 180;
      if (nearBottom && renderedCount < filteredCache.length) renderRows(false);
    });
    $('applySheetsActionButton').addEventListener('click', applyAction);
    $('exportMenuButton').addEventListener('click', event => {
      event.stopPropagation();
      $('exportMenuList').classList.toggle('hidden');
    });
    $('exportXlsxButton').addEventListener('click', exportXlsx);
    $('exportCsvButton').addEventListener('click', exportCsv);
    $('exportPdfButton').addEventListener('click', exportPdf);
    $('saveCellButton').addEventListener('click', saveCellEdit);
    $('cancelCellButton').addEventListener('click', closeCellEditor);
    document.addEventListener('click', closeFloatingMenus);
  }

  function init(currentUser) {
    user = currentUser;
    if (initialized) return;
    initialized = true;
    bindEvents();
    renderAll(true);
  }

  window.StellarSheetsLab = { init };
})();
