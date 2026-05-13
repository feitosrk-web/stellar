(function () {
  const SYSTEM_FONTS = [
    { name: 'Inter / Sistema', value: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' },
    { name: 'Segoe UI', value: '"Segoe UI", sans-serif' },
    { name: 'Arial', value: 'Arial, sans-serif' },
    { name: 'Georgia', value: 'Georgia, serif' },
    { name: 'Consolas', value: 'Consolas, monospace' }
  ];

  const GALACTIC_THEMES = [
    { value: 'neptune', label: 'Neptune' },
    { value: 'supernova', label: 'Supernova' },
    { value: 'blackhole', label: 'Buraco Negro' },
    { value: 'aurora', label: 'Aurora' },
    { value: 'venus-nebula', label: 'Nebulosa de Vénus' },
    { value: 'red-dwarf', label: 'Anã Vermelha' },
    { value: 'aurora-borealis', label: 'Aurora Boreal' },
    { value: 'mixed-supernova', label: 'Supernova Mista' },
    { value: 'quantum-void', label: 'Vazio Quantico' }
  ];

  const ROLE_BADGES = {
    dono: { label: 'Comandante Supremo', className: 'role-owner', symbol: 'sun' },
    admin: { label: 'Oficial de Dados', className: 'role-admin', symbol: 'saturn' },
    cliente: { label: 'Explorador', className: 'role-client', symbol: 'moon' }
  };

  const translations = {
    'pt-BR': {
      'auth.title': 'Command Login',
      'auth.subtitle': 'Entre com suas credenciais para acessar o painel orbital.',
      'auth.password': 'Senha',
      'auth.login': 'Entrar',
      'auth.divider': 'ou crie um acesso local',
      'auth.gender': 'Gênero',
      'auth.genderFemale': 'Feminino',
      'auth.genderMale': 'Masculino',
      'auth.genderNeutral': 'Neutro',
      'auth.create': 'Criar credencial',
      'sidebar.profile': 'Perfil',
      'sidebar.dashboard': 'Dashboard',
      'sidebar.sheets': 'Sheets Lab',
      'sidebar.database': 'Banco de Dados',
      'sidebar.settings': 'Configurações',
      'sidebar.logout': 'Sair',
      'dashboard.subtitle': 'Mapa de orientação de movimentação com filtros multi-nível, checklist persistente e sticky header.',
      'dashboard.upload': 'Upload Orientador',
      'dashboard.columns': 'Colunas',
      'dashboard.clear': 'Limpar checklist',
      'dashboard.exportDone': 'Exportar Concluídos',
      'dashboard.map': 'Mapa de Movimentação',
      'dashboard.search': 'Busca global por programa, arquivo, ação ou destino...',
      'dashboard.columnVisibility': 'Visibilidade de Colunas',
      'dashboard.columnHint': 'Marque as colunas para a tabela e relatórios.',
      'dashboard.showAll': 'Mostrar todas',
      'dashboard.noData': 'Nenhum dado carregado',
      'dashboard.noDataHint': 'Use o upload ou mantenha o CSV original em html/02.',
      'dashboard.lazy': 'Role para carregar mais arquivos',
      'metrics.total': 'Total',
      'metrics.done': 'Migrados',
      'metrics.remaining': 'Restantes',
      'metrics.rows': 'Linhas',
      'metrics.columns': 'Colunas',
      'metrics.emptyCells': 'Células Vazias',
      'sheets.title': 'Sheets Lab',
      'sheets.subtitle': 'Planilhas CSV/XLSX com abas, filtros por coluna, edição manual e exportação profissional.',
      'sheets.upload': 'Upload CSV/XLSX',
      'sheets.editMenu': 'Menu de edição',
      'sheets.apply': 'Aplicar',
      'sheets.exportMenu': 'Exportar',
      'sheets.exportCsv': 'Exportar como CSV',
      'sheets.exportPdf': 'Exportar como PDF',
      'sheets.exportXlsx': 'Exportar como XLSX',
      'sheets.lab': 'Laboratório de Dados',
      'sheets.search': 'Buscar em todas as abas...',
      'sheets.noData': 'Nenhuma planilha carregada',
      'sheets.noDataHint': 'Arquivos XLSX com múltiplas abas criam tabs automaticamente.',
      'sheets.lazy': 'Role para carregar mais linhas',
      'sheets.editCell': 'Editar célula',
      'database.title': 'Banco de Dados',
      'database.subtitle': 'Área restrita para visualizar registros locais do IndexedDB.',
      'database.users': 'Perfis de usuários',
      'database.history': 'Arquivos salvos',
      'database.fonts': 'Fontes carregadas',
      'database.accessLogs': 'Logs de acesso',
      'database.settings': 'Configurações',
      'database.refresh': 'Atualizar',
      'settings.font': 'Fonte do sistema',
      'settings.fontUpload': 'Upload de fonte (.ttf/.woff)',
      'settings.theme': 'Tema galáctico',
      'settings.language': 'Idioma',
      'settings.history': 'Histórico de Arquivos',
      'common.save': 'Salvar',
      'common.cancel': 'Cancelar',
      'greeting.feminino': 'Bem-vinda, Comandante',
      'greeting.masculino': 'Bem-vindo, Agente',
      'greeting.neutro': 'Boas-vindas, Comandante'
    },
    en: {
      'auth.title': 'Command Login',
      'auth.subtitle': 'Enter your credentials to access the orbital panel.',
      'auth.password': 'Password',
      'auth.login': 'Sign in',
      'auth.divider': 'or create a local access',
      'auth.gender': 'Gender',
      'auth.genderFemale': 'Female',
      'auth.genderMale': 'Male',
      'auth.genderNeutral': 'Neutral',
      'auth.create': 'Create credential',
      'sidebar.profile': 'Profile',
      'sidebar.dashboard': 'Dashboard',
      'sidebar.sheets': 'Sheets Lab',
      'sidebar.database': 'Database',
      'sidebar.settings': 'Settings',
      'sidebar.logout': 'Sign out',
      'dashboard.subtitle': 'Movement guidance map with multi-level filters, persistent checklist, and sticky header.',
      'dashboard.upload': 'Upload Guide',
      'dashboard.columns': 'Columns',
      'dashboard.clear': 'Clear checklist',
      'dashboard.exportDone': 'Export Completed',
      'dashboard.map': 'Movement Map',
      'dashboard.search': 'Global search by program, file, action or destination...',
      'dashboard.columnVisibility': 'Column Visibility',
      'dashboard.columnHint': 'Choose the columns shown in tables and reports.',
      'dashboard.showAll': 'Show all',
      'dashboard.noData': 'No data loaded',
      'dashboard.noDataHint': 'Use upload or keep the original CSV in html/02.',
      'dashboard.lazy': 'Scroll to load more files',
      'metrics.total': 'Total',
      'metrics.done': 'Migrated',
      'metrics.remaining': 'Remaining',
      'metrics.rows': 'Rows',
      'metrics.columns': 'Columns',
      'metrics.emptyCells': 'Empty Cells',
      'sheets.title': 'Sheets Lab',
      'sheets.subtitle': 'CSV/XLSX sheets with tabs, column filters, manual editing and pro export.',
      'sheets.upload': 'Upload CSV/XLSX',
      'sheets.editMenu': 'Edit menu',
      'sheets.apply': 'Apply',
      'sheets.exportMenu': 'Export',
      'sheets.exportCsv': 'Export as CSV',
      'sheets.exportPdf': 'Export as PDF',
      'sheets.exportXlsx': 'Export as XLSX',
      'sheets.lab': 'Data Lab',
      'sheets.search': 'Search across all tabs...',
      'sheets.noData': 'No sheet loaded',
      'sheets.noDataHint': 'XLSX files with multiple sheets create tabs automatically.',
      'sheets.lazy': 'Scroll to load more rows',
      'sheets.editCell': 'Edit cell',
      'database.title': 'Database',
      'database.subtitle': 'Restricted area for local IndexedDB records.',
      'database.users': 'User profiles',
      'database.history': 'Saved files',
      'database.fonts': 'Loaded fonts',
      'database.accessLogs': 'Access logs',
      'database.settings': 'Settings',
      'database.refresh': 'Refresh',
      'settings.font': 'System font',
      'settings.fontUpload': 'Font upload (.ttf/.woff)',
      'settings.theme': 'Galactic theme',
      'settings.language': 'Language',
      'settings.history': 'File History',
      'common.save': 'Save',
      'common.cancel': 'Cancel',
      'greeting.feminino': 'Welcome, Commander',
      'greeting.masculino': 'Welcome, Agent',
      'greeting.neutro': 'Welcome, Commander'
    },
    es: {
      'auth.title': 'Login de Comando',
      'auth.subtitle': 'Ingresa tus credenciales para acceder al panel orbital.',
      'auth.password': 'Contraseña',
      'auth.login': 'Entrar',
      'auth.divider': 'o crea un acceso local',
      'auth.gender': 'Género',
      'auth.genderFemale': 'Femenino',
      'auth.genderMale': 'Masculino',
      'auth.genderNeutral': 'Neutro',
      'auth.create': 'Crear credencial',
      'sidebar.profile': 'Perfil',
      'sidebar.dashboard': 'Dashboard',
      'sidebar.sheets': 'Sheets Lab',
      'sidebar.database': 'Base de Datos',
      'sidebar.settings': 'Configuración',
      'sidebar.logout': 'Salir',
      'dashboard.subtitle': 'Mapa de orientación con filtros multinivel, checklist persistente y encabezado fijo.',
      'dashboard.upload': 'Subir Orientador',
      'dashboard.columns': 'Columnas',
      'dashboard.clear': 'Limpiar checklist',
      'dashboard.exportDone': 'Exportar Completados',
      'dashboard.map': 'Mapa de Movimiento',
      'dashboard.search': 'Búsqueda global por programa, archivo, acción o destino...',
      'dashboard.columnVisibility': 'Visibilidad de Columnas',
      'dashboard.columnHint': 'Elige las columnas visibles en tablas e informes.',
      'dashboard.showAll': 'Mostrar todas',
      'dashboard.noData': 'No hay datos cargados',
      'dashboard.noDataHint': 'Usa la carga o conserva el CSV original en html/02.',
      'dashboard.lazy': 'Desplázate para cargar más archivos',
      'metrics.total': 'Total',
      'metrics.done': 'Migrados',
      'metrics.remaining': 'Restantes',
      'metrics.rows': 'Filas',
      'metrics.columns': 'Columnas',
      'metrics.emptyCells': 'Celdas Vacías',
      'sheets.title': 'Sheets Lab',
      'sheets.subtitle': 'Planillas CSV/XLSX con pestañas, filtros por columna, edición manual y exportación profesional.',
      'sheets.upload': 'Subir CSV/XLSX',
      'sheets.editMenu': 'Menú de edición',
      'sheets.apply': 'Aplicar',
      'sheets.exportMenu': 'Exportar',
      'sheets.exportCsv': 'Exportar como CSV',
      'sheets.exportPdf': 'Exportar como PDF',
      'sheets.exportXlsx': 'Exportar como XLSX',
      'sheets.lab': 'Laboratorio de Datos',
      'sheets.search': 'Buscar en todas las pestañas...',
      'sheets.noData': 'No hay planilla cargada',
      'sheets.noDataHint': 'Los XLSX con múltiples hojas crean pestañas automáticamente.',
      'sheets.lazy': 'Desplázate para cargar más filas',
      'sheets.editCell': 'Editar celda',
      'database.title': 'Base de Datos',
      'database.subtitle': 'Área restringida para registros locales de IndexedDB.',
      'database.users': 'Perfiles de usuarios',
      'database.history': 'Archivos guardados',
      'database.fonts': 'Fuentes cargadas',
      'database.accessLogs': 'Logs de acceso',
      'database.settings': 'Configuración',
      'database.refresh': 'Actualizar',
      'settings.font': 'Fuente del sistema',
      'settings.fontUpload': 'Subir fuente (.ttf/.woff)',
      'settings.theme': 'Tema galáctico',
      'settings.language': 'Idioma',
      'settings.history': 'Historial de Archivos',
      'common.save': 'Guardar',
      'common.cancel': 'Cancelar',
      'greeting.feminino': 'Bienvenida, Comandante',
      'greeting.masculino': 'Bienvenido, Agente',
      'greeting.neutro': 'Bienvenide, Comandante'
    },
    ko: {
      'auth.title': '커맨드 로그인',
      'auth.subtitle': '궤도 패널에 접속하려면 자격 증명을 입력하세요.',
      'auth.password': '비밀번호',
      'auth.login': '로그인',
      'auth.divider': '또는 로컬 계정 만들기',
      'auth.gender': '성별',
      'auth.genderFemale': '여성',
      'auth.genderMale': '남성',
      'auth.genderNeutral': '중립',
      'auth.create': '계정 만들기',
      'sidebar.profile': '프로필',
      'sidebar.dashboard': '대시보드',
      'sidebar.sheets': 'Sheets Lab',
      'sidebar.database': '데이터베이스',
      'sidebar.settings': '설정',
      'sidebar.logout': '로그아웃',
      'dashboard.subtitle': '다중 필터, 영구 체크리스트, 고정 헤더가 있는 이동 안내 맵입니다.',
      'dashboard.upload': '가이드 업로드',
      'dashboard.columns': '열',
      'dashboard.clear': '체크리스트 지우기',
      'dashboard.exportDone': '완료 항목 내보내기',
      'dashboard.map': '이동 맵',
      'dashboard.search': '프로그램, 파일, 작업 또는 목적지 검색...',
      'dashboard.columnVisibility': '열 표시',
      'dashboard.columnHint': '표와 보고서에 표시할 열을 선택하세요.',
      'dashboard.showAll': '모두 보기',
      'dashboard.noData': '데이터 없음',
      'dashboard.noDataHint': '업로드하거나 원본 CSV를 html/02에 유지하세요.',
      'dashboard.lazy': '더 많은 파일을 보려면 스크롤하세요',
      'metrics.total': '전체',
      'metrics.done': '마이그레이션됨',
      'metrics.remaining': '남음',
      'metrics.rows': '행',
      'metrics.columns': '열',
      'metrics.emptyCells': '빈 셀',
      'sheets.title': 'Sheets Lab',
      'sheets.subtitle': '탭, 열 필터, 수동 편집, 전문 내보내기를 지원하는 CSV/XLSX 도구입니다.',
      'sheets.upload': 'CSV/XLSX 업로드',
      'sheets.editMenu': '편집 메뉴',
      'sheets.apply': '적용',
      'sheets.exportMenu': '내보내기',
      'sheets.exportCsv': 'CSV로 내보내기',
      'sheets.exportPdf': 'PDF로 내보내기',
      'sheets.exportXlsx': 'XLSX로 내보내기',
      'sheets.lab': '데이터 랩',
      'sheets.search': '모든 탭 검색...',
      'sheets.noData': '시트 없음',
      'sheets.noDataHint': '여러 시트가 있는 XLSX는 자동으로 탭을 생성합니다.',
      'sheets.lazy': '더 많은 행을 보려면 스크롤하세요',
      'sheets.editCell': '셀 편집',
      'database.title': '데이터베이스',
      'database.subtitle': '로컬 IndexedDB 레코드를 보는 제한 영역입니다.',
      'database.users': '사용자 프로필',
      'database.history': '저장된 파일',
      'database.fonts': '로드된 글꼴',
      'database.accessLogs': '접속 로그',
      'database.settings': '설정',
      'database.refresh': '새로고침',
      'settings.font': '시스템 글꼴',
      'settings.fontUpload': '글꼴 업로드 (.ttf/.woff)',
      'settings.theme': '은하 테마',
      'settings.language': '언어',
      'settings.history': '파일 기록',
      'common.save': '저장',
      'common.cancel': '취소',
      'greeting.feminino': '환영합니다, 사령관',
      'greeting.masculino': '환영합니다, 요원',
      'greeting.neutro': '환영합니다, 사령관'
    }
  };

  let cursorStarted = false;
  let cosmicDustStarted = false;
  let booted = false;
  let currentUser = null;
  let currentProfile = null;
  let currentLanguage = 'pt-BR';
  let pendingRoleEmail = null;
  let databaseQueryRows = null;

  function t(key) {
    return translations[currentLanguage]?.[key] || translations['pt-BR'][key] || key;
  }

  function getGenderGreeting(user = currentUser) {
    const profile = currentProfile || {};
    const genero = profile.genero || user?.gender || 'neutro';
    const apelido = profile.apelido || (genero === 'feminino' ? 'Comandante' : genero === 'masculino' ? 'Agente' : 'Comandante');

    if (currentLanguage === 'en') return `Welcome, ${apelido}`;
    if (currentLanguage === 'es') {
      if (genero === 'feminino') return `Bienvenida, ${apelido}`;
      if (genero === 'masculino') return `Bienvenido, ${apelido}`;
      return `Bienvenide, ${apelido}`;
    }
    if (currentLanguage === 'ko') return `환영합니다, ${apelido}`;
    if (genero === 'feminino') return `Bem-vinda, ${apelido}`;
    if (genero === 'masculino') return `Bem-vindo, ${apelido}`;
    return `Boas-vindas, ${apelido}`;
  }

  function translatePage() {
    document.querySelectorAll('[data-i18n]').forEach(element => {
      element.textContent = t(element.dataset.i18n);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
      element.placeholder = t(element.dataset.i18nPlaceholder);
    });

    document.querySelectorAll('[data-i18n-title]').forEach(element => {
      element.title = t(element.dataset.i18nTitle);
    });

    if (currentUser) {
      document.getElementById('welcomeTitle').textContent = getGenderGreeting(currentUser);
    }
  }

  function ensureThemeOptions() {
    const select = document.getElementById('themeSelect');
    if (!select || select.dataset.galacticThemesReady) return;

    select.innerHTML = GALACTIC_THEMES
      .map(theme => `<option value="${escapeHTML(theme.value)}">${escapeHTML(theme.label)}</option>`)
      .join('');
    select.dataset.galacticThemesReady = 'true';
  }

  function applyTheme(theme) {
    const validTheme = GALACTIC_THEMES.some(item => item.value === theme) ? theme : 'neptune';
    document.body.dataset.theme = validTheme;
    window.StellarDB.setSetting('theme', validTheme);
  }

  function applyFont(value) {
    document.documentElement.style.setProperty('--app-font', value);
    window.StellarDB.setSetting('font', value);
  }

  function applyLanguage(language) {
    currentLanguage = translations[language] ? language : 'pt-BR';
    document.documentElement.lang = currentLanguage;
    document.getElementById('languageSelect').value = currentLanguage;
    window.StellarDB.setSetting('language', currentLanguage);
    translatePage();
  }

  function showNeonAlert(message) {
    const alert = document.getElementById('neonAlert');
    if (!alert) return;
    alert.textContent = message;
    alert.classList.remove('hidden', 'is-visible');
    void alert.offsetWidth;
    alert.classList.add('is-visible');
    window.clearTimeout(alert.hideTimer);
    alert.hideTimer = window.setTimeout(() => {
      alert.classList.add('hidden');
      alert.classList.remove('is-visible');
    }, 2900);
  }

  function completeIntroState() {
    const hasActiveUser = Boolean(window.StellarAuth?.getUser?.());
    const hasVisibleApp = !document.getElementById('appShell')?.classList.contains('hidden');
    const hasSavedSession = Boolean(window.StellarState?.hasSavedSession?.());

    if (hasActiveUser || hasVisibleApp || hasSavedSession) {
      window.StellarState?.setState?.(window.StellarState.APP_STATES.DASHBOARD_EMPTY, { source: 'intro-complete' });
      return;
    }

    window.StellarState?.setState?.(window.StellarState.APP_STATES.AUTH, { source: 'intro-complete' });
  }

  function userRole(user = currentUser) {
    return user?.role || 'cliente';
  }

  function canAccessDatabase(user = currentUser) {
    return ['dono', 'admin'].includes(userRole(user));
  }

  function canWriteSchema(user = currentUser) {
    return user?.email === window.StellarDB?.OWNER_EMAIL && userRole(user) === 'dono';
  }

  function ensureRoleBadge() {
    let badge = document.getElementById('stellarRoleBadge');
    if (badge) return badge;

    badge = document.createElement('button');
    badge.id = 'stellarRoleBadge';
    badge.className = 'stellar-role-badge';
    badge.type = 'button';
    badge.setAttribute('aria-label', 'Classe estelar');
    badge.innerHTML = `
      <span class="planet planet-sun" aria-hidden="true"></span>
      <span class="role-tooltip">Explorador</span>
    `;
    document.getElementById('dashboardView')?.appendChild(badge);
    return badge;
  }

  function updateRoleBadge(user = currentUser) {
    const badge = ensureRoleBadge();
    if (!badge) return;

    const role = userRole(user);
    const badgeConfig = ROLE_BADGES[role] || ROLE_BADGES.cliente;
    badge.className = `stellar-role-badge ${badgeConfig.className}`;
    badge.title = badgeConfig.label;
    badge.querySelector('.role-tooltip').textContent = badgeConfig.label;
    badge.querySelector('.planet').className = `planet planet-${badgeConfig.symbol}`;
    document.getElementById('clearChecksButton')?.classList.toggle('access-hidden', role === 'admin');
  }

  function setView(view) {
    if (view === 'database' && !canAccessDatabase()) {
      showNeonAlert('Acesso Negado: Identifique-se para prosseguir');
      view = 'dashboard';
    }

    const views = {
      dashboard: document.getElementById('dashboardView'),
      sheets: document.getElementById('sheetsLabView'),
      database: document.getElementById('databaseView')
    };

    Object.entries(views).forEach(([key, element]) => {
      element.classList.toggle('hidden', key !== view);
    });

    document.getElementById('dashboardNavButton').classList.toggle('active', view === 'dashboard');
    document.getElementById('sheetsNavButton').classList.toggle('active', view === 'sheets');
    document.getElementById('databaseNavButton').classList.toggle('active', view === 'database');

    if (view === 'database') refreshDatabaseView();
  }

  function initCursor() {
    if (cursorStarted) return;

    const cursor = document.getElementById('customCursor');
    const aura = document.getElementById('cursorAura');
    if (!cursor || !aura) return;

    cursorStarted = true;
    const target = { x: innerWidth / 2, y: innerHeight / 2 };
    let visible = false;
    let interactive = false;
    let pressed = false;

    function isInteractive(element) {
      return Boolean(element?.closest?.('button, label, a, input, select, textarea, [role="button"], .editable-cell'));
    }

    addEventListener('pointermove', event => {
      target.x = event.clientX;
      target.y = event.clientY;
      visible = true;
      interactive = isInteractive(event.target);
      cursor.style.display = 'block';
      aura.style.display = 'block';

      if (!document.getElementById('authScreen')?.classList.contains('hidden')) {
        cursor.style.opacity = '1';
        aura.style.opacity = '1';
      }
    });

    addEventListener('pointerleave', () => {
      visible = false;
    });

    addEventListener('pointerdown', () => {
      pressed = true;
    });

    addEventListener('pointerup', () => {
      pressed = false;
    });

    function animate() {
      const size = interactive ? 46 : 28;
      cursor.style.opacity = visible ? '1' : '0';
      aura.style.opacity = visible ? '1' : '0';
      cursor.classList.toggle('is-interactive', interactive);
      cursor.style.transform = `translate3d(${target.x - size / 2}px, ${target.y - size / 2}px, 0) scale(${pressed ? 0.82 : 1})`;
      aura.style.transform = `translate3d(${target.x - 260}px, ${target.y - 260}px, 0)`;
      requestAnimationFrame(animate);
    }

    animate();
  }

  function initCosmicDust() {
    if (cosmicDustStarted) return;

    const canvas = document.getElementById('cosmicCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    cosmicDustStarted = true;
    let width = 0;
    let height = 0;
    let dust = [];
    let tick = 0;

    function resize() {
      const ratio = devicePixelRatio || 1;
      width = canvas.width = Math.floor(innerWidth * ratio);
      height = canvas.height = Math.floor(innerHeight * ratio);
      canvas.style.width = `${innerWidth}px`;
      canvas.style.height = `${innerHeight}px`;
      const count = Math.min(260, Math.floor((innerWidth * innerHeight) / 5600));
      dust = Array.from({ length: count }, (_, index) => ({
        baseX: Math.random() * width,
        baseY: Math.random() * height,
        r: (Math.random() * 1.2 + 0.45) * ratio,
        speed: Math.random() * 0.008 + 0.004,
        phase: Math.random() * Math.PI * 2,
        amp: (Math.random() * 26 + 12) * ratio,
        alpha: Math.random() * 0.62 + 0.14,
        index
      }));
    }

    function draw() {
      tick += 1;
      ctx.clearRect(0, 0, width, height);
      dust.forEach(p => {
        const wave = tick * p.speed + p.phase;
        const x = p.baseX + Math.sin(wave) * p.amp + Math.cos(wave * 0.53) * p.amp * 0.48;
        const y = p.baseY + Math.cos(wave * 0.82) * p.amp * 0.62 + Math.sin(wave * 0.37) * p.amp;
        ctx.beginPath();
        ctx.arc(x, y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(235,245,255,${Math.max(0.06, p.alpha + Math.sin(wave * 2.8) * 0.24)})`;
        ctx.shadowBlur = 9;
        ctx.shadowColor = p.index % 3 === 0 ? 'rgba(103,232,249,.65)' : 'rgba(167,139,250,.55)';
        ctx.fill();
        ctx.shadowBlur = 0;
      });
      requestAnimationFrame(draw);
    }

    addEventListener('resize', resize);
    resize();
    draw();
  }

  async function refreshHistory() {
    const list = document.getElementById('historyList');
    if (!currentUser) return;
    const items = await window.StellarDB.listHistory(currentUser.email);
    list.innerHTML = items.length
      ? items.map(item => `
          <div class="history-item">
            <strong>${escapeHTML(item.fileName)}</strong>
            <span>${escapeHTML(item.module)} · ${item.rows} linha(s) · ${item.sheets} aba(s)</span>
            <small>${new Date(item.createdAt).toLocaleString()}</small>
          </div>
        `).join('')
      : '<p class="muted">Nenhum arquivo processado ainda.</p>';
  }

  function defaultProfileFor(user) {
    const prefix = user.email.split('@')[0] || 'Operador';
    return {
      userEmail: user.email,
      nomeCompleto: '',
      apelido: prefix,
      genero: user.gender || 'neutro',
      avatar: ''
    };
  }

  function applyAvatar(target, avatar, fallbackText) {
    target.textContent = fallbackText;
    target.classList.toggle('has-image', Boolean(avatar));
    target.style.backgroundImage = avatar ? `url("${avatar}")` : '';
  }

  function syncProfileUI() {
    if (!currentUser || !currentProfile) return;

    const apelido = currentProfile.apelido || currentUser.email.split('@')[0] || 'Operador';
    document.getElementById('profileNameMini').textContent = apelido;
    document.getElementById('profileEmailMini').textContent = currentUser.email;
    document.getElementById('welcomeTitle').textContent = getGenderGreeting(currentUser);
    applyAvatar(document.getElementById('profileAvatar'), currentProfile.avatar, apelido.slice(0, 2).toUpperCase());
    applyAvatar(document.getElementById('profileAvatarPreview'), currentProfile.avatar, apelido.slice(0, 2).toUpperCase());

    document.getElementById('profileFullNameInput').value = currentProfile.nomeCompleto || '';
    document.getElementById('profileNicknameInput').value = apelido;
    document.getElementById('profileGenderSelect').value = currentProfile.genero || 'neutro';
  }

  async function loadUserProfile() {
    const savedProfile = await window.StellarDB.getUserPerfil(currentUser.email);
    currentProfile = savedProfile || defaultProfileFor(currentUser);
    if (!savedProfile) {
      await window.StellarDB.saveUserPerfil(currentProfile);
    }
    syncProfileUI();
    updateRoleBadge(currentUser);
  }

  function openProfileModal() {
    syncProfileUI();
    document.getElementById('profileModal').classList.remove('hidden');
  }

  function closeProfileModal() {
    document.getElementById('profileModal').classList.add('hidden');
  }

  async function saveProfile() {
    currentProfile = await window.StellarDB.saveUserPerfil({
      userEmail: currentUser.email,
      nomeCompleto: document.getElementById('profileFullNameInput').value,
      apelido: document.getElementById('profileNicknameInput').value || currentUser.email.split('@')[0],
      genero: document.getElementById('profileGenderSelect').value,
      avatar: currentProfile?.avatar || ''
    });

    syncProfileUI();
    closeProfileModal();
    refreshDatabaseView();
  }

  function uploadProfileAvatar(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      currentProfile = {
        ...(currentProfile || defaultProfileFor(currentUser)),
        avatar: reader.result
      };
      syncProfileUI();
      event.target.value = '';
    };
    reader.readAsDataURL(file);
  }

  async function loadFonts() {
    const select = document.getElementById('fontSelect');
    const customFonts = await window.StellarDB.listFonts(currentUser.email);
    select.innerHTML = [
      ...SYSTEM_FONTS.map(font => `<option value="${escapeHTML(font.value)}">${escapeHTML(font.name)}</option>`),
      ...customFonts.map(font => `<option value="${escapeHTML(font.name)}">${escapeHTML(font.name)}</option>`)
    ].join('');

    customFonts.forEach(font => {
      if ([...document.fonts].some(face => face.family === font.name)) return;
      const face = new FontFace(font.name, `url(${font.dataUrl})`);
      face.load().then(loaded => document.fonts.add(loaded));
    });
  }

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[char]));
  }

  async function uploadFont(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const name = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_');
      await window.StellarDB.addFont({
        userEmail: currentUser.email,
        name,
        dataUrl: reader.result,
        format: file.name.split('.').pop().toLowerCase()
      });
      await loadFonts();
      applyFont(name);
      document.getElementById('fontSelect').value = name;
      event.target.value = '';
      refreshDatabaseView();
    };
    reader.readAsDataURL(file);
  }

  function databaseFilterOptions() {
    return {
      where: {
        column: document.getElementById('databaseWhereColumn')?.value.trim(),
        operator: document.getElementById('databaseWhereOperator')?.value || 'contains',
        value: document.getElementById('databaseWhereValue')?.value.trim()
      },
      sort: {
        column: document.getElementById('databaseSortColumn')?.value.trim(),
        direction: document.getElementById('databaseSortDirection')?.value || 'asc'
      },
      limit: document.getElementById('databaseLimit')?.value
    };
  }

  async function databaseRowsFor(table) {
    if (databaseQueryRows) return databaseQueryRows;
    return window.StellarDB.queryStore(table, databaseFilterOptions());
  }

  function renderRoleAction(row) {
    if (!canWriteSchema() || !row.email) return '';
    return `<button class="button-like small role-edit-btn" data-role-email="${escapeHTML(row.email)}">Editar cargo</button>`;
  }

  function bindRoleButtons() {
    document.querySelectorAll('[data-role-email]').forEach(button => {
      button.addEventListener('click', () => {
        pendingRoleEmail = button.dataset.roleEmail;
        document.getElementById('roleModalUser').textContent = pendingRoleEmail;
        document.getElementById('roleSelect').value = button.dataset.role || 'cliente';
        document.getElementById('roleModal').classList.remove('hidden');
      });
    });
  }

  async function refreshDatabaseView() {
    if (!currentUser) return;

    const canAccess = canAccessDatabase();
    const canWrite = canWriteSchema();
    document.getElementById('databaseRestrictedNotice')?.classList.toggle('hidden', canAccess);
    document.getElementById('databaseTools')?.classList.toggle('hidden', !canAccess);
    document.querySelector('#databaseView .table-shell')?.classList.toggle('hidden', !canAccess);
    document.querySelector('.schema-editor')?.classList.toggle('hidden', !canWrite);
    document.getElementById('addSchemaColumnButton')?.classList.toggle('hidden', !canWrite);

    if (!canAccess) {
      document.getElementById('databaseTableTitle').textContent = 'Acesso restrito';
      document.getElementById('databaseInfo').textContent = '0 registros';
      document.getElementById('databaseTableHead').innerHTML = '';
      document.getElementById('databaseTableBody').innerHTML = '';
      return;
    }

    const table = document.getElementById('databaseTableSelect')?.value || 'users';
    const rows = await databaseRowsFor(table);
    const extraColumns = table === 'users' && canWrite ? ['acoes'] : [];
    const columns = [...new Set([...rows.flatMap(row => Object.keys(row)), ...extraColumns])];
    document.getElementById('databaseTableTitle').textContent = document.getElementById('databaseTableSelect').selectedOptions[0]?.textContent || 'IndexedDB';
    document.getElementById('databaseInfo').textContent = `${rows.length} registros`;

    document.getElementById('databaseTableHead').innerHTML = columns.length
      ? `<tr>${columns.map(column => `<th>${escapeHTML(column)}</th>`).join('')}</tr>`
      : '<tr><th>Info</th></tr>';

    document.getElementById('databaseTableBody').innerHTML = rows.length
      ? rows.map(row => `
          <tr>
            ${columns.map(column => {
              if (column === 'acoes') return `<td>${renderRoleAction(row)}</td>`;
              const value = row[column];
              const rendered = typeof value === 'object' && value !== null ? JSON.stringify(value, null, 2) : String(value ?? '');
              return `<td><div class="database-json">${escapeHTML(rendered)}</div></td>`;
            }).join('')}
          </tr>
        `).join('')
      : '<tr><td>Nenhum registro encontrado.</td></tr>';

    document.querySelectorAll('[data-role-email]').forEach(button => {
      const row = rows.find(item => item.email === button.dataset.roleEmail);
      button.dataset.role = row?.role || 'cliente';
    });
    bindRoleButtons();
  }

  function closeRoleModal() {
    pendingRoleEmail = null;
    document.getElementById('roleModal')?.classList.add('hidden');
  }

  async function saveRole() {
    if (!pendingRoleEmail || !canWriteSchema()) return;
    await window.StellarDB.updateUserRole(pendingRoleEmail, document.getElementById('roleSelect').value);
    closeRoleModal();
    databaseQueryRows = null;
    await refreshDatabaseView();
  }

  async function runDatabaseQuery() {
    try {
      databaseQueryRows = await window.StellarDB.executeQuery(document.getElementById('databaseQueryInput').value);
      document.getElementById('databaseConsoleMessage').textContent = `${databaseQueryRows.length} registro(s) retornado(s).`;
      await refreshDatabaseView();
    } catch (error) {
      databaseQueryRows = null;
      document.getElementById('databaseConsoleMessage').textContent = error.message;
      showNeonAlert(error.message);
    }
  }

  async function addSchemaColumn() {
    if (!canWriteSchema()) {
      showNeonAlert('Somente o Dono pode modificar o schema.');
      return;
    }
    try {
      const table = document.getElementById('databaseTableSelect').value;
      await window.StellarDB.addColumn(table, document.getElementById('schemaColumnInput').value, document.getElementById('schemaDefaultInput').value);
      document.getElementById('databaseConsoleMessage').textContent = 'Coluna adicionada aos registros existentes.';
      databaseQueryRows = null;
      await refreshDatabaseView();
    } catch (error) {
      document.getElementById('databaseConsoleMessage').textContent = error.message;
      showNeonAlert(error.message);
    }
  }

  function applyDatabaseFilters() {
    databaseQueryRows = null;
    refreshDatabaseView();
  }

  async function boot(user) {
    currentUser = user;

    const theme = await window.StellarDB.getSetting('theme', 'neptune');
    const font = await window.StellarDB.getSetting('font', SYSTEM_FONTS[0].value);
    const language = await window.StellarDB.getSetting('language', 'pt-BR');

    ensureThemeOptions();
    document.getElementById('themeSelect').value = theme;
    document.getElementById('settingsProfileInfo').textContent = `${user.email} · ${user.gender} · ${ROLE_BADGES[userRole(user)]?.label || 'Explorador'}`;

    await loadFonts();
    await loadUserProfile();
    document.getElementById('fontSelect').value = font;
    applyTheme(theme);
    applyFont(font);
    applyLanguage(language);
    await refreshHistory();
    await refreshDatabaseView();
    updateRoleBadge(user);

    if (booted) return;
    booted = true;
    initCursor();
    initCosmicDust();
    if (window.lucide) {
      document.getElementById('logoutButton').innerHTML = '<i data-lucide="log-out" aria-hidden="true"></i>';
      window.lucide.createIcons();
    }

    document.getElementById('dashboardNavButton').addEventListener('click', () => setView('dashboard'));
    document.getElementById('sheetsNavButton').addEventListener('click', () => setView('sheets'));
    document.getElementById('databaseNavButton').addEventListener('click', () => setView('database'));
    document.getElementById('profileButton').addEventListener('click', openProfileModal);
    document.getElementById('closeProfileModalButton').addEventListener('click', closeProfileModal);
    document.getElementById('cancelProfileButton').addEventListener('click', closeProfileModal);
    document.getElementById('saveProfileButton').addEventListener('click', saveProfile);
    document.getElementById('profileAvatarInput').addEventListener('change', uploadProfileAvatar);
    document.getElementById('avatarDropzone').addEventListener('dragover', event => {
      event.preventDefault();
      event.currentTarget.classList.add('neon-border');
    });
    document.getElementById('avatarDropzone').addEventListener('dragleave', event => {
      event.currentTarget.classList.remove('neon-border');
    });
    document.getElementById('avatarDropzone').addEventListener('drop', event => {
      event.preventDefault();
      event.currentTarget.classList.remove('neon-border');
      const file = event.dataTransfer.files[0];
      if (!file) return;
      uploadProfileAvatar({ target: { files: [file], value: '' } });
    });
    document.getElementById('settingsButton').addEventListener('click', () => {
      document.getElementById('settingsPanel').classList.remove('hidden');
      refreshHistory();
    });
    document.getElementById('closeSettingsButton').addEventListener('click', () => {
      document.getElementById('settingsPanel').classList.add('hidden');
    });
    document.getElementById('themeSelect').addEventListener('change', event => applyTheme(event.target.value));
    document.getElementById('fontSelect').addEventListener('change', event => applyFont(event.target.value));
    document.getElementById('languageSelect').addEventListener('change', event => applyLanguage(event.target.value));
    document.getElementById('fontUploadInput').addEventListener('change', uploadFont);
    document.getElementById('databaseTableSelect').addEventListener('change', () => {
      databaseQueryRows = null;
      refreshDatabaseView();
    });
    document.getElementById('refreshDatabaseButton').addEventListener('click', refreshDatabaseView);
    document.getElementById('applyDatabaseFilterButton')?.addEventListener('click', applyDatabaseFilters);
    document.getElementById('runDatabaseQueryButton')?.addEventListener('click', runDatabaseQuery);
    document.getElementById('addSchemaColumnButton')?.addEventListener('click', addSchemaColumn);
    document.getElementById('closeRoleModalButton')?.addEventListener('click', closeRoleModal);
    document.getElementById('cancelRoleButton')?.addEventListener('click', closeRoleModal);
    document.getElementById('saveRoleButton')?.addEventListener('click', saveRole);
  }

  window.StellarUI = {
    boot,
    setView,
    refreshHistory,
    refreshDatabaseView,
    showNeonAlert,
    completeIntroState,
    escapeHTML,
    t,
    translatePage,
    getGenderGreeting
  };

  document.addEventListener('DOMContentLoaded', () => {
    ensureThemeOptions();
    initCursor();
    initCosmicDust();
    translatePage();
  });
})();

(function () {
  const pointer = { x: innerWidth / 2, y: innerHeight / 2, active: false };

  addEventListener('pointermove', event => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
  });

  function initIntro() {
    const screen = document.getElementById('introScreen');
    const canvas = document.getElementById('introCanvas');
    if (!screen || !canvas) {
      document.body.classList.add('intro-complete');
      return;
    }

    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];
    let start = performance.now();

    function resize() {
      const ratio = devicePixelRatio || 1;
      width = canvas.width = Math.floor(innerWidth * ratio);
      height = canvas.height = Math.floor(innerHeight * ratio);
      canvas.style.width = `${innerWidth}px`;
      canvas.style.height = `${innerHeight}px`;
      particles = Array.from({ length: Math.min(720, Math.floor(innerWidth * innerHeight / 1800)) }, () => ({
        x: (Math.random() - 0.5) * width,
        y: (Math.random() - 0.5) * height,
        z: Math.random() * width + 1,
        r: (Math.random() * 1.8 + 0.35) * ratio,
        hue: Math.random() > 0.78 ? 210 : 188
      }));
    }

    function draw(now) {
      const ratio = devicePixelRatio || 1;
      const elapsed = now - start;
      const speed = elapsed < 1700 ? 26 : 8;
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.translate(width / 2, height / 2);

      particles.forEach(particle => {
        particle.z -= speed * ratio;
        if (particle.z <= 2) {
          particle.x = (Math.random() - 0.5) * width;
          particle.y = (Math.random() - 0.5) * height;
          particle.z = width;
        }

        const scale = width / particle.z;
        const x = particle.x * scale;
        const y = particle.y * scale;
        const alpha = Math.min(1, Math.max(0.08, scale * 0.18));
        ctx.beginPath();
        ctx.arc(x, y, particle.r * Math.min(scale, 5), 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${particle.hue}, 95%, 66%, ${alpha})`;
        ctx.shadowBlur = 18 * ratio;
        ctx.shadowColor = `hsla(${particle.hue}, 95%, 62%, .85)`;
        ctx.fill();
      });

      ctx.restore();

      if (elapsed < 3350) {
        requestAnimationFrame(draw);
      } else {
        screen.classList.add('is-done');
        document.body.classList.add('intro-complete');
        window.StellarUI?.completeIntroState?.();
        setTimeout(() => screen.remove(), 950);
      }
    }

    addEventListener('resize', resize);
    resize();
    requestAnimationFrame(draw);
  }

  function initPeriodicDust() {
    const canvas = document.createElement('canvas');
    canvas.id = 'periodicDustCanvas';
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, {
      position: 'fixed',
      inset: '0',
      zIndex: '-2',
      pointerEvents: 'none'
    });
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let ratio = 1;
    let particles = [];
    let lastWave = 0;

    function resize() {
      ratio = devicePixelRatio || 1;
      width = canvas.width = Math.floor(innerWidth * ratio);
      height = canvas.height = Math.floor(innerHeight * ratio);
      canvas.style.width = `${innerWidth}px`;
      canvas.style.height = `${innerHeight}px`;
    }

    function accentColor(alpha) {
      const raw = getComputedStyle(document.documentElement).getPropertyValue('--accent-rgb').trim() || '103, 232, 249';
      return `rgba(${raw}, ${alpha})`;
    }

    function dustMode() {
      return document.body.dataset.theme || 'neptune';
    }

    function emitWave(now) {
      lastWave = now;
      const mode = dustMode();
      const count = mode === 'mixed-supernova' ? 72 : mode === 'quantum-void' ? 30 : Math.min(52, Math.max(22, Math.floor(innerWidth / 34)));
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const originX = mode === 'mixed-supernova' ? width / 2 : Math.random() * width;
        const originY = mode === 'mixed-supernova' ? height / 2 : Math.random() * height;
        const speed = (mode === 'quantum-void' ? Math.random() * 0.04 : Math.random() * 0.28 + 0.08) * ratio;
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          ttl: Math.random() * 2200 + 1800,
          size: (Math.random() * 2.6 + 0.6) * ratio,
          drift: Math.random() * Math.PI * 2,
          mode
        });
      }
    }

    function draw(now) {
      ctx.clearRect(0, 0, width, height);
      if (!document.getElementById('appShell')?.classList.contains('hidden') && now - lastWave > 3000) {
        emitWave(now);
      }

      particles = particles.filter(particle => particle.life < particle.ttl);
      particles.forEach(particle => {
        const mode = particle.mode || dustMode();
        const px = pointer.x * ratio;
        const py = pointer.y * ratio;
        const dx = particle.x - px;
        const dy = particle.y - py;
        const distance = Math.max(80 * ratio, Math.hypot(dx, dy));
        const force = pointer.active ? Math.min(mode === 'quantum-void' ? 2.2 : 1.4, 9000 / (distance * distance)) : 0;
        const spiral = mode === 'venus-nebula' ? 0.018 * ratio : 0;
        const pulse = mode === 'red-dwarf' ? 1 + Math.sin(now * 0.006 + particle.drift) * 0.42 : 1;
        const wave = mode === 'aurora-borealis' ? Math.sin(now * 0.0018 + particle.drift) * 0.22 * ratio : 0;

        particle.vx += (dx / distance) * force + Math.cos(particle.drift + particle.life * 0.01) * spiral;
        particle.vy += (dy / distance) * force + wave + Math.sin(particle.drift + particle.life * 0.01) * spiral;
        particle.vx *= 0.992;
        particle.vy *= 0.992;
        particle.x += particle.vx + Math.sin(now * 0.001 + particle.drift) * 0.08 * ratio;
        particle.y += particle.vy + Math.cos(now * 0.0013 + particle.drift) * 0.08 * ratio;
        particle.life += 16;

        const phase = particle.life / particle.ttl;
        const alpha = Math.sin(Math.PI * phase) * 0.42;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * pulse, 0, Math.PI * 2);
        ctx.fillStyle = accentColor(mode === 'quantum-void' ? alpha * (pointer.active ? 1.35 : 0.55) : alpha);
        ctx.shadowBlur = 14 * ratio;
        ctx.shadowColor = accentColor(alpha * 1.6);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      requestAnimationFrame(draw);
    }

    addEventListener('resize', resize);
    resize();
    requestAnimationFrame(draw);
  }

  document.addEventListener('DOMContentLoaded', () => {
    initIntro();
    initPeriodicDust();
  });
})();
