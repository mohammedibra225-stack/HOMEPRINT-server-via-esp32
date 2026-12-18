/* ============================================================
   HOME PRINT — app.js
   Point d'entrée de l'application :
   - thème clair/sombre (localStorage + prefers-color-scheme)
   - i18n français / anglais (localStorage)
   - toasts, modales, boîte de confirmation
   - page Paramètres (défauts d'impression, infos système)
   - initialisation des modules
   ============================================================ */

'use strict';

/* ---------- Dictionnaire i18n ---------- */
const STRINGS = {
  fr: {
    nav_dashboard: 'Tableau de bord', nav_print: 'Nouvelle impression', nav_history: 'Historique',
    nav_printer: 'Imprimante', nav_settings: 'Paramètres', nav_about: 'À propos',
    demo: 'Mode démonstration', demo_short: 'démo',
    demo_title: 'Mode démonstration actif.',
    demo_text: "L'imprimante et l'ESP32-S3 ne sont pas encore connectés : les états affichés sont simulés à des fins de test de l'interface.",
    dash_title: 'Tableau de bord', docs_printed: 'Documents imprimés', jobs_pending: 'Travaux en attente',
    recent_prints: 'Dernières impressions', see_all: 'Voir tout', quick_actions: 'Actions rapides',
    new_print: 'Nouvelle impression', refresh_state: "Actualiser l'état", connection: 'Connexion',
    print_title: 'Nouvelle impression',
    print_sub: 'Sélectionnez un document et configurez les options.',
    drop_here: 'Glissez-déposez', drop_or: 'un fichier ici, ou', browse: 'Parcourir les fichiers',
    preview: 'Aperçu', print_settings: "Paramètres d'impression",
    copies: 'Nombre de copies', paper_format: 'Format du papier', orientation: 'Orientation',
    portrait: 'Portrait', landscape: 'Paysage', color_mode: 'Couleur', color: 'Couleur',
    bw: 'Noir et blanc', quality: 'Qualité',
    q_draft: 'Brouillon', q_normal: 'Normale', q_high: 'Haute',
    launch: "Lancer l'impression",
    sim_notice: 'Simulation — aucune impression réelle ne sera envoyée.',
    cancel: 'Annuler', confirm: 'Confirmer', close: 'Fermer',
    history_title: 'Historique', history_sub: "Documents imprimés et travaux en file d'attente.",
    f_all: 'Tous', f_done: 'Terminé', f_pending: 'En attente', f_failed: 'Échec',
    th_doc: 'Document', th_date: 'Date', th_format: 'Format', th_copies: 'Copies',
    th_status: 'État', th_actions: 'Actions', job_details: 'Détails du travail',
    printer_title: 'Imprimante', printer_sub: 'État du périphérique et informations techniques.',
    printer_demo_text: "Les informations ci-dessous sont fictives et servent à tester l'interface.",
    tech_info: 'Informations techniques', error_log: "Messages d'erreur",
    settings_title: 'Paramètres', settings_sub: "Personnalisez l'interface et les valeurs par défaut.",
    appearance: 'Apparence', theme: 'Thème', light: 'Clair', dark: 'Sombre', language: 'Langue',
    default_settings: 'Impression par défaut', save_defaults: 'Enregistrer par défaut',
    network_info: 'Réseau', system_info: 'Système', about_title: 'À propos',
    stage_send: 'Envoi au serveur…', stage_queue: 'Mise en file d’attente…',
    stage_print: 'Impression en cours (simulation)…', stage_spool: 'Finalisation du travail…',
    stage_done: 'Travail terminé (simulation).',
    toast_no_file: 'Veuillez d’abord sélectionner un document.',
    toast_bad_type: 'Format non pris en charge. Utilisez PDF, JPG, JPEG ou PNG.',
    toast_too_big: 'Fichier trop volumineux (25 Mo maximum).',
    toast_busy: 'Une impression est en cours.',
    toast_print_done: 'Impression simulée terminée et ajoutée à l’historique.',
    toast_print_cancelled: 'Impression annulée (simulation).',
    toast_file_removed: 'Document supprimé.',
    toast_deleted: 'Travail supprimé de l’historique.',
    toast_refreshed: 'État actualisé (données de démonstration).',
    toast_defaults_saved: 'Paramètres par défaut enregistrés.',
    confirm_remove_title: 'Supprimer le document ?',
    confirm_remove_msg: 'Le fichier sélectionné et son aperçu seront retirés.',
    confirm_delete_title: 'Supprimer ce travail ?',
    confirm_delete_msg: 'Cette action retirera définitivement l’entrée de l’historique.',
    err_localStorage: 'Stockage local indisponible : les préférences ne seront pas conservées.'
  },
  en: {
    nav_dashboard: 'Dashboard', nav_print: 'New print', nav_history: 'History',
    nav_printer: 'Printer', nav_settings: 'Settings', nav_about: 'About',
    demo: 'Demo mode', demo_short: 'demo',
    demo_title: 'Demo mode active.',
    demo_text: 'The printer and ESP32-S3 are not connected yet: displayed states are simulated for interface testing.',
    dash_title: 'Dashboard', docs_printed: 'Printed documents', jobs_pending: 'Pending jobs',
    recent_prints: 'Recent prints', see_all: 'See all', quick_actions: 'Quick actions',
    new_print: 'New print', refresh_state: 'Refresh status', connection: 'Connection',
    print_title: 'New print',
    print_sub: 'Select a document and configure the options.',
    drop_here: 'Drag & drop', drop_or: 'a file here, or', browse: 'Browse files',
    preview: 'Preview', print_settings: 'Print settings',
    copies: 'Number of copies', paper_format: 'Paper size', orientation: 'Orientation',
    portrait: 'Portrait', landscape: 'Landscape', color_mode: 'Color', color: 'Color',
    bw: 'Black & white', quality: 'Quality',
    q_draft: 'Draft', q_normal: 'Normal', q_high: 'High',
    launch: 'Start printing',
    sim_notice: 'Simulation — no real print job will be sent.',
    cancel: 'Cancel', confirm: 'Confirm', close: 'Close',
    history_title: 'History', history_sub: 'Printed documents and queued jobs.',
    f_all: 'All', f_done: 'Done', f_pending: 'Pending', f_failed: 'Failed',
    th_doc: 'Document', th_date: 'Date', th_format: 'Size', th_copies: 'Copies',
    th_status: 'Status', th_actions: 'Actions', job_details: 'Job details',
    printer_title: 'Printer', printer_sub: 'Device status and technical information.',
    printer_demo_text: 'The information below is fictional and only used to test the interface.',
    tech_info: 'Technical information', error_log: 'Error messages',
    settings_title: 'Settings', settings_sub: 'Customize the interface and default values.',
    appearance: 'Appearance', theme: 'Theme', light: 'Light', dark: 'Dark', language: 'Language',
    default_settings: 'Default print settings', save_defaults: 'Save as defaults',
    network_info: 'Network', system_info: 'System', about_title: 'About',
    stage_send: 'Sending to server…', stage_queue: 'Queuing job…',
    stage_print: 'Printing (simulation)…', stage_spool: 'Finishing job…',
    stage_done: 'Job completed (simulation).',
    toast_no_file: 'Please select a document first.',
    toast_bad_type: 'Unsupported format. Use PDF, JPG, JPEG or PNG.',
    toast_too_big: 'File too large (25 MB maximum).',
    toast_busy: 'A print job is already running.',
    toast_print_done: 'Simulated print completed and added to history.',
    toast_print_cancelled: 'Print cancelled (simulation).',
    toast_file_removed: 'Document removed.',
    toast_deleted: 'Job removed from history.',
    toast_refreshed: 'Status refreshed (demo data).',
    toast_defaults_saved: 'Default settings saved.',
    confirm_remove_title: 'Remove document?',
    confirm_remove_msg: 'The selected file and its preview will be removed.',
    confirm_delete_title: 'Delete this job?',
    confirm_delete_msg: 'This will permanently remove the history entry.',
    err_localStorage: 'Local storage unavailable: preferences will not be kept.'
  }
};

/** Traduction : t('clé') avec repli sur le français puis sur la clé. */
function t(key) {
  const lang = localStorage.getItem('homeprint_lang') || 'fr';
  return (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.fr[key] || key;
}

/** Applique les traductions aux éléments [data-i18n]. */
function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  const title = document.getElementById('topbar-title');
  if (title && Navigation) {
    const map = { dashboard: 'nav_dashboard', print: 'nav_print', history: 'nav_history', printer: 'nav_printer', settings: 'nav_settings', about: 'nav_about' };
    const key = map[Navigation.current];
    if (key) title.textContent = t(key);
  }
  if (PrinterModule) PrinterModule.setWelcome();
}

/* ---------- Thème ---------- */
const Theme = (() => {
  const KEY = 'homeprint_theme';

  function current() {
    const saved = localStorage.getItem(KEY);
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function apply(theme) {
    document.documentElement.dataset.theme = theme;
    document.querySelectorAll('#seg-theme .seg-btn').forEach(b =>
      b.classList.toggle('active', b.dataset.value === theme));
    const icon = document.getElementById('theme-icon');
    if (icon) icon.setAttribute('data-lucide', theme === 'dark' ? 'sun' : 'moon');
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }
  function toggle() {
    const next = current() === 'dark' ? 'light' : 'dark';
    localStorage.setItem(KEY, next);
    apply(next);
  }
  function init() {
    apply(current());
    document.getElementById('btn-theme').addEventListener('click', toggle);
    document.querySelectorAll('#seg-theme .seg-btn').forEach(btn =>
      btn.addEventListener('click', () => {
        localStorage.setItem(KEY, btn.dataset.value);
        apply(btn.dataset.value);
      }));
  }
  return { init };
})();

/* ---------- Toasts ---------- */
const TOAST_ICONS = { success: 'check-circle-2', error: 'alert-circle', info: 'info' };

function toast(message, type = 'info', duration = 3600) {
  const box = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.setAttribute('role', 'status');
  el.innerHTML = `<i data-lucide="${TOAST_ICONS[type] || 'info'}"></i><span>${History.escapeHtml(message)}</span>`;
  box.appendChild(el);
  if (typeof lucide !== 'undefined') lucide.createIcons();
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 260);
  }, duration);
}

/* ---------- Modales ---------- */
function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

/** Boîte de confirmation — renvoie une Promise<booléen>. */
function confirmDialog({ title, message }) {
  return new Promise(resolve => {
    const modal = document.getElementById('modal-confirm');
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-message').textContent = message;
    openModal('modal-confirm');

    const ok = document.getElementById('confirm-ok');
    const cancel = document.getElementById('confirm-cancel');
    const backdrop = e => { if (e.target === modal) done(false); };
    const onKey = e => { if (e.key === 'Escape') done(false); };

    function done(val) {
      closeModal('modal-confirm');
      ok.removeEventListener('click', onOk);
      cancel.removeEventListener('click', onCancel);
      modal.removeEventListener('click', backdrop);
      document.removeEventListener('keydown', onKey);
      resolve(val);
    }
    const onOk = () => done(true);
    const onCancel = () => done(false);

    ok.addEventListener('click', onOk);
    cancel.addEventListener('click', onCancel);
    modal.addEventListener('click', backdrop);
    document.addEventListener('keydown', onKey);
  });
}

/* ---------- Paramètres ---------- */
const SettingsModule = (() => {
  function loadDefaults() {
    let defs = {};
    try { defs = JSON.parse(localStorage.getItem('homeprint_defaults') || '{}'); } catch (e) { /* ignore */ }
    if (defs.copies) document.getElementById('def-copies').value = defs.copies;
    if (defs.format) document.getElementById('def-format').value = defs.format;
    if (defs.color) document.getElementById('def-color').value = defs.color;
    if (defs.quality) document.getElementById('def-quality').value = defs.quality;
  }

  function saveDefaults() {
    const defs = {
      copies: Math.min(99, Math.max(1, parseInt(document.getElementById('def-copies').value, 10) || 1)),
      format: document.getElementById('def-format').value,
      color: document.getElementById('def-color').value,
      quality: document.getElementById('def-quality').value,
      orientation: (JSON.parse(localStorage.getItem('homeprint_defaults') || '{}').orientation) || 'portrait'
    };
    localStorage.setItem('homeprint_defaults', JSON.stringify(defs));
    PrintModule.applyDefaults();
    App.toast(t('toast_defaults_saved'), 'success');
  }

  function initLang() {
    const sel = document.getElementById('sel-lang');
    sel.value = localStorage.getItem('homeprint_lang') || 'fr';
    sel.addEventListener('change', () => {
      localStorage.setItem('homeprint_lang', sel.value);
      document.documentElement.lang = sel.value;
      applyI18n();
      History.render();
      History.renderRecent();
      App.toast(sel.value === 'en' ? 'Language switched to English.' : 'Langue changée en français.', 'info');
    });
  }

  function fillSystemInfo() {
    const nav = navigator.userAgent;
    let browser = 'Navigateur inconnu';
    if (nav.includes('Edg/')) browser = 'Microsoft Edge';
    else if (nav.includes('Chrome/')) browser = 'Google Chrome';
    else if (nav.includes('Firefox/')) browser = 'Mozilla Firefox';
    else if (nav.includes('Safari/') && nav.includes('Version/')) browser = 'Safari';
    document.getElementById('sys-browser').textContent = browser;
    const res = document.getElementById('sys-res');
    const updateRes = () => { res.textContent = window.innerWidth + ' × ' + window.innerHeight; };
    updateRes();
    window.addEventListener('resize', updateRes);
    const tick = () => {
      const lang = localStorage.getItem('homeprint_lang') || 'fr';
      document.getElementById('sys-time').textContent =
        new Date().toLocaleTimeString(lang === 'en' ? 'en-GB' : 'fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    };
    tick();
    setInterval(tick, 1000);
  }

  function init() {
    loadDefaults();
    initLang();
    fillSystemInfo();
    document.getElementById('btn-save-defaults').addEventListener('click', saveDefaults);
    ['def-copies', 'def-format', 'def-color', 'def-quality'].forEach(id =>
      document.getElementById(id).addEventListener('change', saveDefaults));
  }
  return { init };
})();

/* ---------- Namespace global App ---------- */
const App = {
  toast,
  confirm: confirmDialog,
  openModal,
  closeModal,
  t
};

/* ---------- Démarrage ---------- */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof lucide !== 'undefined') lucide.createIcons();

  // Détection du stockage local
  try {
    localStorage.setItem('__hp_test', '1');
    localStorage.removeItem('__hp_test');
  } catch (e) {
    console.warn(t('err_localStorage'));
  }

  Theme.init();
  applyI18n();
  Navigation.init();   // sélectionne la page initiale (hash)
  History.init();
  PrinterModule.init();
  PrintModule.init();
  SettingsModule.init();

  // Fermeture de la modale « Détails »
  document.getElementById('job-close').addEventListener('click', () => closeModal('modal-job'));
  document.getElementById('job-close-2').addEventListener('click', () => closeModal('modal-job'));
  document.getElementById('modal-job').addEventListener('click', e => {
    if (e.target.id === 'modal-job') closeModal('modal-job');
  });

  if (typeof lucide !== 'undefined') lucide.createIcons();
});