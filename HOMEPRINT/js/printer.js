/* ============================================================
   HOME PRINT — printer.js
   État de l'imprimante et du serveur ESP32-S3 (démonstration).
   Remplit le tableau de bord et la page « Imprimante ».
   ============================================================ */

const PrinterModule = (() => {
  'use strict';

  let refreshing = false;

  /** Remplit les cartes du tableau de bord à partir de l'API (démo). */
  async function refreshDashboard() {
    const status = await Api.getStatus();

    setText('dash-printer-status', status.printer.statusLabel);
    setText('dash-wifi-ssid', status.wifi.ssid);
    setText('dash-wifi-status', status.wifi.connected ? 'Connecté (démo)' : 'Déconnecté (démo)');
    setText('dash-esp-name', status.esp.name);
    setText('dash-esp-status', status.esp.statusLabel);
    setText('dash-ip', status.printer.ip);
    setText('dash-printed-count', String(History.countByStatus('done')));
    setText('dash-pending-count', String(History.countByStatus('pending')));

    History.renderRecent();
  }

  /** Remplit la page « Imprimante ». */
  async function refreshPrinterPage() {
    const info = await Api.getPrinter();
    setText('printer-status-badge', info.statusLabel);
    setText('printer-ip', info.ip);
    setText('tech-tray', info.tray);
    setText('tech-ink', info.ink);
  }

  /** Actualisation avec indicateur visuel + toast. */
  async function refreshAll(showToast = true) {
    if (refreshing) return;
    refreshing = true;
    document.querySelectorAll('#btn-refresh-dash, #btn-refresh-printer').forEach(b => b.disabled = true);
    try {
      await Promise.all([refreshDashboard(), refreshPrinterPage()]);
      if (showToast) App.toast(t('toast_refreshed'), 'info');
    } finally {
      refreshing = false;
      document.querySelectorAll('#btn-refresh-dash, #btn-refresh-printer').forEach(b => b.disabled = false);
    }
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  /** Message de bienvenue daté (tableau de bord). */
  function setWelcome() {
    const el = document.getElementById('welcome-sub');
    if (!el) return;
    const lang = localStorage.getItem('homeprint_lang') || 'fr';
    const date = new Date().toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR',
      { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    el.textContent = (lang === 'en' ? 'Welcome to HOME PRINT — ' : 'Bienvenue sur HOME PRINT — ') + date + '.';
  }

  function init() {
    const btnDash = document.getElementById('btn-refresh-dash');
    const btnPrinter = document.getElementById('btn-refresh-printer');
    if (btnDash) btnDash.addEventListener('click', () => refreshAll(true));
    if (btnPrinter) btnPrinter.addEventListener('click', () => refreshAll(true));
    setWelcome();
    refreshAll(false);
  }

  return { init, refreshDashboard, refreshAll, setWelcome };
})();