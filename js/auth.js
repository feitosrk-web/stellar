(function () {
  const SESSION_KEY = 'stellar_os_session';
  const LOGIN_FLAG_KEY = 'isLoggedIn';
  let currentUser = null;
  let authReady = false;

  function getGreeting(user) {
    return window.StellarUI?.getGenderGreeting?.(user) || 'Bem-vindo, Comandante';
  }

  function setMessage(message, ok = false) {
    const element = document.getElementById('authMessage');
    element.textContent = message || '';
    element.style.color = ok ? '#bbf7d0' : '#fecaca';
  }

  function showNeonAlert(message) {
    window.StellarUI?.showNeonAlert?.(message);
  }

  function getRole(user = currentUser) {
    return user?.role || 'cliente';
  }

  function canAccessDatabase(user = currentUser) {
    return ['dono', 'admin'].includes(getRole(user));
  }

  function canWriteSchema(user = currentUser) {
    return user?.email === window.StellarDB?.OWNER_EMAIL && getRole(user) === 'dono';
  }

  function saveSession(user) {
    const payload = JSON.stringify(user);
    localStorage.setItem(SESSION_KEY, payload);
    sessionStorage.setItem(SESSION_KEY, payload);
    sessionStorage.setItem(LOGIN_FLAG_KEY, 'true');
  }

  function readSession() {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY) || 'null');
    } catch (error) {
      console.error('Sessao local invalida:', error);
      clearSession();
      return null;
    }
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(LOGIN_FLAG_KEY);
  }

  async function finishLogin(user) {
    currentUser = user;
    saveSession(user);

    const authScreen = document.getElementById('authScreen');
    const appShell = document.getElementById('appShell');

    authScreen.classList.add('hidden');
    authScreen.style.display = 'none';
    authScreen.style.opacity = '0';
    authScreen.style.visibility = 'hidden';

    await window.StellarUI.boot(user);

    appShell.classList.remove('hidden');
    window.StellarState?.setState?.(window.StellarState.APP_STATES.DASHBOARD_EMPTY, { user });
    window.StellarState?.updateView?.();
    window.StellarUI?.setView?.('dashboard');
    await window.StellarDB.addAccessLog({ userEmail: user.email, action: 'login' });
    window.StellarDashboard.init(user);
    window.StellarSheetsLab.init(user);
    window.StellarUI.refreshDatabaseView?.();
  }

  async function login(event) {
    event.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
      const user = await window.StellarDB.validateUser(email, password);
      saveSession(user);
      await finishLogin(user);
    } catch (error) {
      console.error('Falha no login:', error);
      setMessage(error.message);
      showNeonAlert('Acesso Negado: Identifique-se para prosseguir');
    }
  }

  async function register(event) {
    event.preventDefault();
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const gender = document.getElementById('registerGender').value;

    try {
      const user = await window.StellarDB.createUser({ email, password, gender });
      setMessage('Credencial criada. Entrando no sistema...', true);
      saveSession(user);
      await finishLogin(user);
    } catch (error) {
      setMessage(error.message);
    }
  }

  function openLogoutModal() {
    document.getElementById('logoutConfirmModal').classList.remove('hidden');
  }

  function closeLogoutModal() {
    document.getElementById('logoutConfirmModal').classList.add('hidden');
  }

  async function logout() {
    if (currentUser?.email) {
      await window.StellarDB.addAccessLog({ userEmail: currentUser.email, action: 'logout' });
    }
    window.StellarDashboard?.resetSession?.();
    window.StellarState?.clearDashboardCache?.();
    clearSession();
    location.reload();
  }

  async function checkAuth() {
    const savedSession = readSession();
    if (sessionStorage.getItem(LOGIN_FLAG_KEY) === 'true' && savedSession?.email) {
      try {
        const freshUsers = await window.StellarDB.listUsers();
        const freshUser = freshUsers.find(user => user.email === savedSession.email) || savedSession;
        saveSession(freshUser);
        await finishLogin(freshUser);
        return true;
      } catch (error) {
        console.error('Falha ao restaurar sessao ativa:', error);
        clearSession();
      }
    }

    currentUser = null;
    window.StellarState?.setState?.(window.StellarState.APP_STATES.AUTH);
    return false;
  }

  async function init() {
    try {
      await window.StellarDB.seedOwnerUser();
    } catch (error) {
      console.error('Falha ao preparar usuario Dono no IndexedDB:', error);
      setMessage('Falha ao abrir o banco local. Veja o console.');
      return;
    }

    document.getElementById('loginForm').addEventListener('submit', login);
    document.getElementById('registerForm').addEventListener('submit', register);
    document.getElementById('logoutButton').addEventListener('click', openLogoutModal);
    document.getElementById('confirmLogoutButton').addEventListener('click', logout);
    document.getElementById('cancelLogoutButton').addEventListener('click', closeLogoutModal);

    authReady = true;
    const isAuthenticated = await checkAuth();
    if (isAuthenticated) return;

    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPassword').value = '';
    setMessage('');
  }

  window.StellarAuth = {
    init,
    checkAuth,
    getUser: () => currentUser,
    getRole,
    canAccessDatabase,
    canWriteSchema,
    isReady: () => authReady,
    getGreeting,
    showNeonAlert
  };

  document.addEventListener('DOMContentLoaded', init);
})();
