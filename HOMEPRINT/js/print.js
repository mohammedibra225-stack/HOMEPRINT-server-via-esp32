/* ============================================================
   HOME PRINT — print.js
   Page « Nouvelle impression » :
   - sélection / glisser-déposer de fichiers (PDF, JPG, PNG)
   - aperçu navigateur (iframe PDF, <img> pour images)
   - paramètres d'impression (appliquent les valeurs par défaut)
   - SIMULATION d'impression avec barre de progression
     (aucune donnée n'est réellement envoyée à l'ESP32-S3)
   ============================================================ */

const PrintModule = (() => {
  'use strict';

  const MAX_SIZE = 25 * 1024 * 1024; // 25 Mo
  const ACCEPTED = ['pdf', 'jpg', 'jpeg', 'png'];

  const state = {
    file: null,        // objet File sélectionné
    objectUrl: null,   // URL d'aperçu à révoquer
    orientation: 'portrait',
    printing: false,
    progressTimer: null
  };

  const $ = id => document.getElementById(id);

  /* ---------- Helpers ---------- */
  function fileExt(name) { return (name.split('.').pop() || '').toLowerCase(); }

  function setPrinting(on) {
    state.printing = on;
    $('btn-print').disabled = on;
    $('btn-cancel-print').classList.toggle('hidden', !on);
  }

  /* ---------- Sélection / dépôt de fichiers ---------- */
  function handleFiles(fileList) {
    const file = fileList && fileList[0];
    if (!file) return;

    const ext = fileExt(file.name);
    if (!ACCEPTED.includes(ext)) {
      App.toast(t('toast_bad_type'), 'error');
      return;
    }
    if (file.size > MAX_SIZE) {
      App.toast(t('toast_too_big'), 'error');
      return;
    }

    clearFile();
    state.file = file;
    renderFileCard();
    renderPreview(ext);
  }

  function renderFileCard() {
    const f = state.file;
    $('file-name').textContent = f.name;
    $('file-size').textContent = History.formatBytes(f.size);
    $('file-card').classList.remove('hidden');
    $('dropzone').classList.add('hidden');

    const thumb = $('file-thumb');
    const ext = fileExt(f.name);
    thumb.innerHTML = (ext === 'pdf')
      ? '<i data-lucide="file-text"></i>'
      : '<i data-lucide="file-image"></i>';
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function renderPreview(ext) {
    state.objectUrl = URL.createObjectURL(state.file);
    const box = $('preview-content');
    box.innerHTML = '';
    if (ext === 'pdf') {
      const iframe = document.createElement('iframe');
      iframe.src = state.objectUrl + '#toolbar=0';
      iframe.title = 'Aperçu du document PDF';
      box.appendChild(iframe);
    } else {
      const img = document.createElement('img');
      img.src = state.objectUrl;
      img.alt = 'Aperçu de ' + state.file.name;
      box.appendChild(img);
    }
    $('preview-wrap').classList.remove('hidden');
  }

  function clearFile() {
    if (state.objectUrl) { URL.revokeObjectURL(state.objectUrl); state.objectUrl = null; }
    state.file = null;
    $('file-card').classList.add('hidden');
    $('preview-wrap').classList.add('hidden');
    $('preview-content').innerHTML = '';
    $('dropzone').classList.remove('hidden');
    $('file-input').value = '';
  }

  async function onRemoveFile() {
    if (state.printing) { App.toast(t('toast_busy'), 'error'); return; }
    const ok = await App.confirm({ title: t('confirm_remove_title'), message: t('confirm_remove_msg') });
    if (ok) { clearFile(); App.toast(t('toast_file_removed'), 'info'); }
  }

  /* ---------- Paramètres ---------- */
  function readOptions() {
    return {
      copies: Math.min(99, Math.max(1, parseInt($('opt-copies').value, 10) || 1)),
      format: $('opt-format').value,
      orientation: state.orientation,
      color: $('opt-color').value,
      quality: $('opt-quality').value
    };
  }

  /** Applique les valeurs par défaut enregistrées dans les paramètres. */
  function applyDefaults() {
    let defs = {};
    try { defs = JSON.parse(localStorage.getItem('homeprint_defaults') || '{}'); } catch (e) { /* ignore */ }
    if (defs.copies) $('opt-copies').value = defs.copies;
    if (defs.format) $('opt-format').value = defs.format;
    if (defs.color) $('opt-color').value = defs.color;
    if (defs.quality) $('opt-quality').value = defs.quality;
    if (defs.orientation) setOrientation(defs.orientation, false);
  }

  function setOrientation(value, notify = true) {
    state.orientation = value;
    document.querySelectorAll('#seg-orientation .seg-btn').forEach(b =>
      b.classList.toggle('active', b.dataset.value === value));
    if (notify) saveCurrentAsDefaults();
  }

  /* Mémorise silencieusement les réglages courants comme défauts. */
  function saveCurrentAsDefaults() {
    const opts = readOptions();
    try { localStorage.setItem('homeprint_defaults', JSON.stringify(opts)); } catch (e) { /* ignore */ }
  }

  /* ---------- Simulation d'impression ---------- */
  const STAGES = () => ([
    { pct: 12, label: t('stage_send'),   dur: 700 },
    { pct: 30, label: t('stage_queue'),  dur: 650 },
    { pct: 62, label: t('stage_print'),  dur: 1500 },
    { pct: 88, label: t('stage_spool'),  dur: 800 },
    { pct: 100, label: t('stage_done'),  dur: 500 }
  ]);

  function setProgress(pct, label) {
    $('progress-bar').style.width = pct + '%';
    $('progress-pct').textContent = pct + ' %';
    if (label) $('progress-status').textContent = label;
  }

  async function launch() {
    if (state.printing) return;
    if (!state.file) { App.toast(t('toast_no_file'), 'error'); return; }

    const opts = readOptions();
    const payload = { name: state.file.name, size: state.file.size, ...opts };

    // Soumission (simulée) — plus tard : POST /api/print vers l'ESP32-S3
    const res = await Api.submitPrint(payload);

    // Lancement de la barre de progression simulée
    setPrinting(true);
    $('progress-wrap').classList.remove('hidden');
    $('progress-bar').classList.remove('done');
    setProgress(0, t('stage_send'));

    const stages = STAGES();
    let stageIdx = 0;
    let pct = 0;

    state.progressTimer = setInterval(() => {
      const stage = stages[stageIdx];
      pct = Math.min(stage.pct, pct + Math.max(1, Math.ceil((stage.pct - pct) / (stage.dur / 90))));

      if (pct >= stage.pct) {
        stageIdx++;
        if (stageIdx >= stages.length) { finish(res.jobId, payload); return; }
      }
      setProgress(Math.round(pct), stage.label);
    }, 90);
  }

  function finish(jobId, payload) {
    clearInterval(state.progressTimer);
    state.progressTimer = null;
    setPrinting(false);
    setProgress(100, t('stage_done'));
    $('progress-bar').classList.add('done');

    // Le travail simulé aboutit toujours ; l'historique de démo contient
    // déjà des exemples d'échec pour illustrer tous les états.
    History.addJob({
      id: jobId,
      name: payload.name,
      size: payload.size,
      date: Date.now(),
      format: payload.format,
      orientation: payload.orientation,
      color: payload.color,
      quality: payload.quality,
      copies: payload.copies,
      status: 'done'
    });
    PrinterModule.refreshDashboard();

    App.toast(t('toast_print_done'), 'success');

    // Masque la progression après un court délai, garde le fichier sélectionné
    setTimeout(() => $('progress-wrap').classList.add('hidden'), 1400);
  }

  function cancel() {
    if (!state.printing) return;
    clearInterval(state.progressTimer);
    state.progressTimer = null;
    setPrinting(false);
    $('progress-wrap').classList.add('hidden');
    App.toast(t('toast_print_cancelled'), 'info');
  }

  /* ---------- Initialisation ---------- */
  function init() {
    const dz = $('dropzone');
    const input = $('file-input');

    dz.addEventListener('click', () => input.click());
    dz.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
    $('btn-browse').addEventListener('click', e => { e.stopPropagation(); input.click(); });
    input.addEventListener('change', () => handleFiles(input.files));

    ['dragenter', 'dragover'].forEach(ev => dz.addEventListener(ev, e => {
      e.preventDefault(); dz.classList.add('dragover');
    }));
    ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, e => {
      e.preventDefault(); dz.classList.remove('dragover');
    }));
    dz.addEventListener('drop', e => handleFiles(e.dataTransfer.files));

    $('btn-remove-file').addEventListener('click', onRemoveFile);
    $('btn-print').addEventListener('click', launch);
    $('btn-cancel-print').addEventListener('click', cancel);
    $('opt-copies').addEventListener('change', saveCurrentAsDefaults);
    $('opt-format').addEventListener('change', saveCurrentAsDefaults);
    $('opt-color').addEventListener('change', saveCurrentAsDefaults);
    $('opt-quality').addEventListener('change', saveCurrentAsDefaults);

    document.querySelectorAll('#seg-orientation .seg-btn').forEach(btn =>
      btn.addEventListener('click', () => setOrientation(btn.dataset.value)));

    applyDefaults();
  }

  return { init, applyDefaults };
})();