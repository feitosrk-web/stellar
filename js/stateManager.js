(function () {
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

  function setState(nextState, detail = {}) {
    currentState = nextState;
    document.body.dataset.appState = nextState;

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

  function hasSavedSession() {
    return Boolean(sessionStorage.getItem('stellar_os_session') || localStorage.getItem('stellar_os_session'));
  }

  window.StellarState = {
    APP_STATES,
    getState: () => currentState,
    setState,
    onChange,
    clearDashboardCache,
    markDashboardImported,
    markDashboardWaiting,
    hasSavedSession
  };

  document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('appShell')?.classList.contains('hidden')) return;
    if (hasSavedSession()) return;
    setState(APP_STATES.AUTH);
  });
})();
