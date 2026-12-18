/* ============================================================
   HOME PRINT — history.js
   Historique des travaux d'impression.
   - Stockage local (localStorage) avec données fictives de démo
     initialisées au premier lancement.
   - Rendu du tableau, filtres, détails, suppression avec
     confirmation.
   ============================================================ */

const History = (() => {
  'use strict';

  const STORAGE_KEY = 'homeprint_history_v1';
  let filter = 'all';

  /* ---------- Données de démonstration ---------- */
  function seedJobs() {
    const now = Date.now();
    const h = 3600 * 1000, d = 24 * h;
    return [
      { id: 'JOB-X7K2P', name: 'Contrat_location_2026.pdf', size: 245678, date: now - 26 * h, format: 'A4', orientation: 'portrait', color: 'color', quality: 'high', copies: 1, status: 'done' },
      { id: 'JOB-M4Q8D', name: 'Photo_vacances_ete.jpg',   size: 1832455, date: now - 2 * d, format: 'A4', orientation: 'landscape', color: 'color', quality: 'normal', copies: 2, status: 'done' },
      { id: 'JOB-T9R1L', name: 'Menu_anniversaire.png',    size: 420331, date: now - 2 * d - 5 * h, format: 'A5', orientation: 'portrait', color: 'bw', quality: 'draft', copies: 1, status: 'pending' },
      { id: 'JOB-B2N6W', name: 'Facture_electricite.pdf',  size: 98411,  date: now - 4 * d, format: 'A4', orientation: 'portrait', color: 'bw', quality: 'normal', copies: 1, status: 'failed' },
      { id: 'JOB-Z5C3V', name: 'CV_Martin_Dubois.pdf',     size: 154220, date: now - 6 * d, format: 'A4', orientation: 'portrait', color: 'color', quality: 'high', copies: 3, status: 'done' }
    ];
  }

  /* ---------- Persistance ---------- */
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* stockage indisponible : on repart sur la démo */ }
    const jobs = seedJobs();
    save(jobs);
    return jobs;
  }
  function save(jobs) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs)); } catch (e) { /* ignore */ }
  }

  let jobs = load();

  function getAll() { return [...jobs].sort((a, b) => b.date - a.date); }
  function getRecent(n = 4) { return getAll().slice(0, n); }
  function countByStatus(status) { return jobs.filter(j => j.status === status).length; }

  function addJob(job) {
    jobs.unshift(job);
    save(jobs);
    render();
  }

  function removeJob(id) {
    jobs = jobs.filter(j => j.id !== id);
    save(jobs);
    render();
  }

  /* ---------- Libellés ---------- */
  const STATUS = {
    done:    { fr: 'Terminé',    en: 'Done',    cls: 'green' },
    pending: { fr: 'En attente', en: 'Pending', cls: 'amber' },
    failed:  { fr: 'Échec',      en: 'Failed',  cls: 'red' }
  };
  const QUALITY = {
    draft:  { fr: 'Brouillon', en: 'Draft' },
    normal: { fr: 'Normale',   en: 'Normal' },
    high:   { fr: 'Haute',     en: 'High' }
  };
  const COLOR = {
    color: { fr: 'Couleur',        en: 'Color' },
    bw:    { fr: 'Noir et blanc',  en: 'B&W' }
  };
  const ORIENTATION = {
    portrait:  { fr: 'Portrait',  en: 'Portrait' },
    landscape: { fr: 'Paysage',   en: 'Landscape' }
  };

  const lang = () => localStorage.getItem('homeprint_lang') || 'fr';
  const pick = dict => (dict[lang()] || dict.fr);

  function statusBadge(status) {
    const s = STATUS[status] || STATUS.pending;
    return `<span class="badge ${s.cls}">${pick(s)}</span>`;
  }

  function fileIcon(name) {
    const ext = (name.split('.').pop() || '').toLowerCase();
    if (ext === 'pdf') return 'file-text';
    if (['jpg', 'jpeg', 'png'].includes(ext)) return 'file-image';
    return 'file';
  }

  /* ---------- Rendu ---------- */
  function render() {
    const tbody = document.getElementById('history-body');
    const empty = document.getElementById('history-empty');
    if (!tbody) return;

    const list = getAll().filter(j => filter === 'all' || j.status === filter);
    tbody.innerHTML = '';

    list.forEach(job => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <div class="doc-cell">
            <span class="d-icon"><i data-lucide="${fileIcon(job.name)}"></i></span>
            <div>
              <div class="d-name" title="${escapeHtml(job.name)}">${escapeHtml(job.name)}</div>
              <div class="d-size">${formatBytes(job.size)}</div>
            </div>
          </div>
        </td>
        <td class="muted" style="white-space:nowrap">${formatDate(job.date)}</td>
        <td><span class="badge blue">${job.format}</span></td>
        <td>× ${job.copies}</td>
        <td>${statusBadge(job.status)}</td>
        <td>
          <div class="td-actions">
            <button class="icon-btn" data-action="details" data-id="${job.id}" title="Détails" aria-label="Détails">
              <i data-lucide="eye"></i>
            </button>
            <button class="icon-btn danger" data-action="delete" data-id="${job.id}" title="Supprimer" aria-label="Supprimer">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        </td>`;
      tbody.appendChild(tr);
    });

    empty.classList.toggle('hidden', list.length > 0);
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function renderRecent() {
    const ul = document.getElementById('recent-list');
    const empty = document.getElementById('recent-empty');
    if (!ul) return;
    const recent = getRecent(4);
    ul.innerHTML = recent.map(job => `
      <li>
        <span class="r-icon"><i data-lucide="${fileIcon(job.name)}"></i></span>
        <span class="r-name" title="${escapeHtml(job.name)}">${escapeHtml(job.name)}</span>
        <span class="r-date">${formatDate(job.date)}</span>
        ${statusBadge(job.status)}
      </li>`).join('');
    empty.classList.toggle('hidden', recent.length > 0);
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  /* ---------- Détails (modale) ---------- */
  function showDetails(id) {
    const job = jobs.find(j => j.id === id);
    if (!job) return;
    const box = document.getElementById('job-details');
    box.innerHTML = `
      <ul class="info-list">
        <li><span>Document</span><strong>${escapeHtml(job.name)}</strong></li>
        <li><span>Taille</span><strong>${formatBytes(job.size)}</strong></li>
        <li><span>Date</span><strong>${formatDate(job.date, true)}</strong></li>
        <li><span>Format papier</span><strong>${job.format}</strong></li>
        <li><span>Orientation</span><strong>${pick(ORIENTATION[job.orientation] || ORIENTATION.portrait)}</strong></li>
        <li><span>Couleur</span><strong>${pick(COLOR[job.color] || COLOR.color)}</strong></li>
        <li><span>Qualité</span><strong>${pick(QUALITY[job.quality] || QUALITY.normal)}</strong></li>
        <li><span>Copies</span><strong>× ${job.copies}</strong></li>
        <li><span>État</span><strong>${statusBadge(job.status)}</strong></li>
        <li><span>Référence</span><strong>${job.id}</strong></li>
      </ul>`;
    App.openModal('modal-job');
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  /* ---------- Événements ---------- */
  function init() {
    document.getElementById('history-filters').addEventListener('click', e => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      filter = chip.dataset.filter;
      document.querySelectorAll('#history-filters .chip').forEach(c => c.classList.toggle('active', c === chip));
      render();
    });

    document.getElementById('history-body').addEventListener('click', async e => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const id = btn.dataset.id;
      if (btn.dataset.action === 'details') {
        showDetails(id);
      } else if (btn.dataset.action === 'delete') {
        const ok = await App.confirm({
          title: t('confirm_delete_title'),
          message: t('confirm_delete_msg')
        });
        if (!ok) return;
        await Api.deleteJob(id); // démo — sera réel sur l'ESP32-S3
        removeJob(id);
        PrinterModule.refreshDashboard();
        App.toast(t('toast_deleted'), 'success');
      }
    });

    renderRecent();
  }

  /* ---------- Helpers partagés ---------- */
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }
  function formatBytes(bytes) {
    if (!bytes && bytes !== 0) return '—';
    if (bytes < 1024) return bytes + ' o';
    if (bytes < 1024 ** 2) return (bytes / 1024).toFixed(1).replace('.', ',') + ' Ko';
    return (bytes / 1024 ** 2).toFixed(1).replace('.', ',') + ' Mo';
  }
  function formatDate(ts, withTime = false) {
    const d = new Date(ts);
    const date = d.toLocaleDateString(lang() === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
    if (!withTime) return date;
    return date + ' · ' + d.toLocaleTimeString(lang() === 'en' ? 'en-GB' : 'fr-FR', { hour: '2-digit', minute: '2-digit' });
  }

  return { init, render, renderRecent, addJob, getAll, getRecent, countByStatus,
           escapeHtml, formatBytes, formatDate };
})();