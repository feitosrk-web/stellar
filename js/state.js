(function () {
  const SESSION_KEY = 'stellar_os_session';
  const LOGIN_FLAG_KEY = 'isLoggedIn';
  const APP_STATES = {
    INTRO: 'intro',
    AUTH: 'auth',
    DASHBOARD_EMPTY: 'dashboard-empty',
    DASHBOARD_ACTIVE: 'dashboard-active'
  };

  const DASHBOARD_CACHE_KEYS = [
    'stellar_dashboard_rows',
    'stellar_dashboard_completed',
    'stellar_dashboard_visible_columns',
    'stellar_dashboard_has_import'
  ];

  let currentState = APP_STATES.INTRO;
  const listeners = new Set();

  function hasSavedSession() {
    return sessionStorage.getItem(LOGIN_FLAG_KEY) === 'true'
      && Boolean(sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY));
  }

  function hardShow(element) {
    if (!element) return;
    element.classList.remove('hidden');
    element.style.display = '';
    element.style.opacity = '';
    element.style.visibility = '';
  }

  function hardHide(element) {
    if (!element) return;
    element.classList.add('hidden');
    element.style.display = 'none';
    element.style.opacity = '0';
    element.style.visibility = 'hidden';
  }

  function updateView() {
    const authScreen = document.getElementById('authScreen');
    const appShell = document.getElementById('appShell');

    if (currentState === APP_STATES.DASHBOARD_EMPTY || currentState === APP_STATES.DASHBOARD_ACTIVE || hasSavedSession()) {
      hardHide(authScreen);
      hardShow(appShell);
      return;
    }

    if (currentState === APP_STATES.AUTH) {
      hardHide(appShell);
      hardShow(authScreen);
    }
  }

  function setState(nextState, detail = {}) {
    currentState = nextState;
    document.body.dataset.appState = nextState;
    updateView();

    const payload = { state: nextState, detail };
    listeners.forEach(listener => listener(payload));
    window.dispatchEvent(new CustomEvent('stellar:statechange', { detail: payload }));
  }

  function onChange(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  function clearDashboardCache() {
    DASHBOARD_CACHE_KEYS.forEach(key => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });
  }

  function markDashboardImported() {
    sessionStorage.setItem('stellar_dashboard_has_import', 'true');
    setState(APP_STATES.DASHBOARD_ACTIVE);
  }

  function markDashboardWaiting() {
    sessionStorage.removeItem('stellar_dashboard_has_import');
    setState(APP_STATES.DASHBOARD_EMPTY);
  }

  window.StellarState = {
    APP_STATES,
    getState: () => currentState,
    setState,
    onChange,
    updateView,
    clearDashboardCache,
    markDashboardImported,
    markDashboardWaiting,
    hasSavedSession
  };

  document.addEventListener('DOMContentLoaded', () => {
    if (hasSavedSession()) {
      setState(APP_STATES.DASHBOARD_EMPTY, { source: 'saved-session' });
      return;
    }

    setState(APP_STATES.AUTH, { source: 'initial-load' });
  });
})();
