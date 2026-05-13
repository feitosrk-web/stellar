(function () {
  const DB_NAME = 'stellar_os_final_frontier';
  const DB_VERSION = 4;
  const OWNER_EMAIL = 'thewoottdev@cosmic.com';
  const OWNER_PASSWORD = 'Thewoottdev@2007';
  const ALLOWED_STORES = ['users', 'userPerfil', 'history', 'fonts', 'accessLogs', 'settings'];
  const ROLE_LABELS = {
    cliente: 'Cliente',
    admin: 'Admin',
    dono: 'Dono'
  };

  let dbPromise;

  function openDB() {
    if (dbPromise) return dbPromise;

    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = event => {
        const db = event.target.result;

        if (!db.objectStoreNames.contains('users')) {
          db.createObjectStore('users', { keyPath: 'email' });
        }

        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }

        if (!db.objectStoreNames.contains('fonts')) {
          const store = db.createObjectStore('fonts', { keyPath: 'id' });
          store.createIndex('userEmail', 'userEmail', { unique: false });
        }

        if (!db.objectStoreNames.contains('history')) {
          const store = db.createObjectStore('history', { keyPath: 'id' });
          store.createIndex('userEmail', 'userEmail', { unique: false });
          store.createIndex('createdAt', 'createdAt', { unique: false });
        }

        if (!db.objectStoreNames.contains('accessLogs')) {
          const store = db.createObjectStore('accessLogs', { keyPath: 'id' });
          store.createIndex('userEmail', 'userEmail', { unique: false });
          store.createIndex('createdAt', 'createdAt', { unique: false });
        }

        if (!db.objectStoreNames.contains('userPerfil')) {
          db.createObjectStore('userPerfil', { keyPath: 'userEmail' });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        console.error('Falha ao abrir IndexedDB:', request.error);
        reject(request.error);
      };
      request.onblocked = () => {
        console.error('Abertura do IndexedDB bloqueada por outra aba ou versao antiga aberta.');
      };
    });

    return dbPromise;
  }

  async function storeAction(storeName, mode, action) {
    if (!ALLOWED_STORES.includes(storeName)) throw new Error('Tabela nao permitida.');
    const db = await openDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, mode);
      const store = transaction.objectStore(storeName);
      const request = action(store);

      transaction.onerror = () => {
        console.error(`Falha na transacao IndexedDB (${storeName}/${mode}):`, transaction.error);
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        console.error(`Falha na operacao IndexedDB (${storeName}/${mode}):`, request.error);
        reject(request.error);
      };
    });
  }

  function getAll(storeName) {
    return storeAction(storeName, 'readonly', store => store.getAll());
  }

  function get(storeName, key) {
    return storeAction(storeName, 'readonly', store => store.get(key));
  }

  async function put(storeName, value) {
    await storeAction(storeName, 'readwrite', store => store.put(value));
    return value;
  }

  function remove(storeName, key) {
    return storeAction(storeName, 'readwrite', store => store.delete(key));
  }

  async function sha256(value) {
    const bytes = new TextEncoder().encode(value);
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(hash)].map(byte => byte.toString(16).padStart(2, '0')).join('');
  }

  function uid(prefix = 'id') {
    if (crypto.randomUUID) return `${prefix}_${crypto.randomUUID()}`;
    return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
  }

  function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  function sanitizeUser(user) {
    if (!user) return null;
    const { passwordHash, ...safeUser } = user;
    return {
      role: 'cliente',
      ...safeUser
    };
  }

  function userCanAccessDatabase(user) {
    return user?.email === OWNER_EMAIL && user?.role === 'dono';
  }

  function userCanEditRoles(user) {
    return user?.email === OWNER_EMAIL && user?.role === 'dono';
  }

  async function createUser({ email, password, gender }) {
    const normalizedEmail = normalizeEmail(email);
    const existing = await get('users', normalizedEmail);
    if (existing) throw new Error('Este email ja esta cadastrado.');

    const user = {
      email: normalizedEmail,
      gender,
      role: normalizedEmail === OWNER_EMAIL ? 'dono' : 'cliente',
      passwordHash: await sha256(password),
      createdAt: new Date().toISOString()
    };

    await put('users', user);
    return sanitizeUser(user);
  }

  async function validateUser(email, password) {
    const normalizedEmail = normalizeEmail(email);
    const user = await get('users', normalizedEmail);
    if (!user) throw new Error('Credenciais nao encontradas.');

    const passwordHash = await sha256(password);
    if (passwordHash !== user.passwordHash) throw new Error('Senha invalida.');

    if (!user.role || normalizedEmail === OWNER_EMAIL) {
      user.role = normalizedEmail === OWNER_EMAIL ? 'dono' : 'cliente';
      await put('users', user);
    }

    return sanitizeUser(user);
  }

  async function seedOwnerUser() {
    const existing = await get('users', OWNER_EMAIL);
    await put('users', {
      ...existing,
      email: OWNER_EMAIL,
      gender: existing?.gender || 'masculino',
      role: 'dono',
      passwordHash: await sha256(OWNER_PASSWORD),
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }

  function seedDemoUser() {
    return seedOwnerUser();
  }

  async function updateUserRole(email, role) {
    const normalizedEmail = normalizeEmail(email);
    if (!ROLE_LABELS[role]) throw new Error('Cargo invalido.');
    const user = await get('users', normalizedEmail);
    if (!user) throw new Error('Usuario nao encontrado.');

    user.role = normalizedEmail === OWNER_EMAIL ? 'dono' : role;
    user.updatedAt = new Date().toISOString();
    await put('users', user);
    return sanitizeUser(user);
  }

  async function setSetting(key, value) {
    return put('settings', { key, value, updatedAt: new Date().toISOString() });
  }

  async function getSetting(key, fallback = null) {
    const record = await get('settings', key);
    return record ? record.value : fallback;
  }

  function listSettings() {
    return getAll('settings');
  }

  async function addFont({ userEmail, name, dataUrl, format }) {
    return put('fonts', {
      id: uid('font'),
      userEmail,
      name,
      dataUrl,
      format,
      createdAt: new Date().toISOString()
    });
  }

  async function listFonts(userEmail) {
    const fonts = await getAll('fonts');
    return fonts.filter(font => font.userEmail === userEmail);
  }

  async function listAllFonts(userEmail) {
    const fonts = await getAll('fonts');
    return fonts
      .filter(font => !userEmail || font.userEmail === userEmail)
      .map(font => ({
        ...font,
        dataUrl: font.dataUrl ? `[base64 ${Math.round(font.dataUrl.length / 1024)}KB]` : ''
      }));
  }

  async function addHistory({ userEmail, module, fileName, sheets = 1, rows = 0 }) {
    return put('history', {
      id: uid('file'),
      userEmail,
      module,
      fileName,
      sheets,
      rows,
      createdAt: new Date().toISOString()
    });
  }

  async function listHistory(userEmail) {
    const rows = await getAll('history');
    return rows
      .filter(item => !userEmail || item.userEmail === userEmail)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 80);
  }

  async function addAccessLog({ userEmail, action }) {
    return put('accessLogs', {
      id: uid('access'),
      userEmail,
      action,
      userAgent: navigator.userAgent,
      createdAt: new Date().toISOString()
    });
  }

  async function listAccessLogs(userEmail) {
    const rows = await getAll('accessLogs');
    return rows
      .filter(item => !userEmail || item.userEmail === userEmail)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 80);
  }

  async function listUsers() {
    const users = await getAll('users');
    return users.map(sanitizeUser);
  }

  function getUserPerfil(userEmail) {
    return get('userPerfil', userEmail);
  }

  async function saveUserPerfil({ userEmail, nomeCompleto, apelido, genero, avatar }) {
    return put('userPerfil', {
      userEmail,
      nomeCompleto: String(nomeCompleto || '').trim(),
      apelido: String(apelido || '').trim(),
      genero: String(genero || 'neutro').trim(),
      avatar: avatar || '',
      updatedAt: new Date().toISOString()
    });
  }

  async function listUserPerfis() {
    const profiles = await getAll('userPerfil');
    return profiles.map(profile => ({
      ...profile,
      avatar: profile.avatar ? `[base64 ${Math.round(profile.avatar.length / 1024)}KB]` : ''
    }));
  }

  async function rawRowsForStore(storeName) {
    if (storeName === 'users') return listUsers();
    if (storeName === 'fonts') return listAllFonts();
    if (!ALLOWED_STORES.includes(storeName)) throw new Error('Tabela nao permitida.');
    return getAll(storeName);
  }

  function compareValues(left, operator, right) {
    const a = String(left ?? '').toLowerCase();
    const b = String(right ?? '').toLowerCase();
    if (!b && operator !== 'equals') return true;
    if (operator === 'equals') return a === b;
    if (operator === 'startsWith') return a.startsWith(b);
    if (operator === 'gt') return Number(left) > Number(right);
    if (operator === 'lt') return Number(left) < Number(right);
    return a.includes(b);
  }

  function applyQueryOptions(rows, options = {}) {
    let output = [...rows];
    const where = options.where || {};

    if (where.column && (where.value || where.operator === 'equals')) {
      output = output.filter(row => compareValues(row[where.column], where.operator || 'contains', where.value));
    }

    if (options.sort?.column) {
      const direction = options.sort.direction === 'desc' ? -1 : 1;
      output.sort((a, b) => String(a[options.sort.column] ?? '').localeCompare(String(b[options.sort.column] ?? ''), 'pt-BR') * direction);
    }

    const limit = Number(options.limit);
    if (Number.isFinite(limit) && limit > 0) output = output.slice(0, limit);
    return output;
  }

  async function queryStore(storeName, options = {}) {
    const rows = await rawRowsForStore(storeName);
    return applyQueryOptions(rows, options);
  }

  function parseSQL(sql) {
    const text = String(sql || '').trim().replace(/\s+/g, ' ');
    const match = text.match(/^select\s+(.+?)\s+from\s+([a-zA-Z0-9_]+)(?:\s+where\s+(.+?))?(?:\s+order\s+by\s+([a-zA-Z0-9_]+)(?:\s+(asc|desc))?)?(?:\s+limit\s+(\d+))?;?$/i);
    if (!match) throw new Error('Use um SELECT simples: SELECT campos FROM tabela WHERE campo = valor ORDER BY campo LIMIT 20;');

    const [, selectPart, storeName, wherePart, sortColumn, sortDirection, limit] = match;
    const fields = selectPart.trim() === '*' ? null : selectPart.split(',').map(field => field.trim()).filter(Boolean);
    let where = null;

    if (wherePart) {
      const whereMatch = wherePart.match(/^([a-zA-Z0-9_]+)\s*(=|>|<|like)\s*['"]?(.+?)['"]?$/i);
      if (!whereMatch) throw new Error('WHERE suportado: campo = valor, campo > valor, campo < valor ou campo LIKE valor.');
      const operatorMap = { '=': 'equals', '>': 'gt', '<': 'lt', like: 'contains' };
      where = {
        column: whereMatch[1],
        operator: operatorMap[whereMatch[2].toLowerCase()],
        value: whereMatch[3]
      };
    }

    return {
      storeName,
      fields,
      options: {
        where,
        sort: sortColumn ? { column: sortColumn, direction: sortDirection || 'asc' } : null,
        limit: limit ? Number(limit) : null
      }
    };
  }

  async function executeQuery(sql) {
    const parsed = parseSQL(sql);
    const rows = await queryStore(parsed.storeName, parsed.options);
    if (!parsed.fields) return rows;
    return rows.map(row => parsed.fields.reduce((output, field) => {
      output[field] = row[field] ?? '';
      return output;
    }, {}));
  }

  async function addColumn(storeName, columnName, defaultValue = '') {
    const column = String(columnName || '').trim();
    if (!column) throw new Error('Informe o nome da coluna.');
    if (storeName === 'users' && ['email', 'passwordHash'].includes(column)) throw new Error('Coluna reservada.');

    const rows = await getAll(storeName);
    await Promise.all(rows.map(row => {
      if (Object.prototype.hasOwnProperty.call(row, column)) return Promise.resolve(row);
      return put(storeName, {
        ...row,
        [column]: defaultValue,
        updatedAt: new Date().toISOString()
      });
    }));
    return queryStore(storeName, {});
  }

  window.StellarDB = {
    openDB,
    OWNER_EMAIL,
    ROLE_LABELS,
    createUser,
    validateUser,
    seedOwnerUser,
    seedDemoUser,
    userCanAccessDatabase,
    userCanEditRoles,
    getSetting,
    setSetting,
    listSettings,
    addFont,
    listFonts,
    listAllFonts,
    addHistory,
    listHistory,
    addAccessLog,
    listAccessLogs,
    listUsers,
    updateUserRole,
    getUserPerfil,
    saveUserPerfil,
    listUserPerfis,
    rawRowsForStore,
    queryStore,
    executeQuery,
    addColumn,
    remove,
    uid
  };
})();
