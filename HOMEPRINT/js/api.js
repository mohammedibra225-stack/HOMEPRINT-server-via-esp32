/* ============================================================
   HOME PRINT — api.js
   Couche de communication avec le serveur d'impression.
   ------------------------------------------------------------
   MODE DÉMO : aucune requête réseau n'est effectuée.
   Les méthodes ci-dessous simulent la latence et renvoient
   des données fictives, clairement identifiées comme telles.

   CONTRAT PRÉVISIONNEL (firmware ESP32-S3 à venir) :
     GET    /api/status        -> état général du système
     GET    /api/printer       -> état et infos imprimante
     POST   /api/print         -> envoyer un travail d'impression
     GET    /api/jobs          -> liste des travaux
     DELETE /api/jobs/{id}     -> supprimer un travail

   Pour brancher le matériel plus tard : remplacer le corps des
   méthodes par de véritables appels `fetch()` vers ces routes.
   L'interface n'aura pas besoin d'être modifiée.
   ============================================================ */

const Api = (() => {
  'use strict';

  const SIMULATED_LATENCY = 450; // ms — latence factice pour la démo

  /** Données fictives de l'imprimante (démonstration). */
  const DEMO_PRINTER = {
    name: 'Epson Stylus SX230',
    connection: 'USB 2.0',
    server: 'ESP32-S3 N16R8',
    ip: '192.168.1.64',
    ssid: 'HomeWiFi_5G',
    firmware: null, // firmware non installé — à venir
    status: 'offline', // 'offline' | 'ready' | 'printing' | 'error' (démo)
    statusLabel: 'Hors ligne (démo)',
    tray: '100 feuilles',
    ink: 'Simulé — 78 %',
    resolution: '5760 × 1440 dpi',
    speed: "jusqu'à 30 ppm"
  };

  /** Données fictives du serveur ESP32-S3 (démonstration). */
  const DEMO_SERVER = {
    name: 'Serveur ESP32-S3',
    status: 'simulated',
    statusLabel: 'Simulé — firmware à venir',
    uptime: '—',
    ip: '192.168.1.64',
    signal: 82
  };

  const delay = (ms = SIMULATED_LATENCY) =>
    new Promise(resolve => setTimeout(resolve, ms));

  /**
   * État général du système.
   * Contrat futur : GET /api/status
   */
  async function getStatus() {
    await delay();
    return {
      demo: true,
      printer: { ...DEMO_PRINTER },
      wifi: { ssid: DEMO_PRINTER.ssid, connected: true, demo: true, signal: DEMO_SERVER.signal },
      esp: { ...DEMO_SERVER }
    };
  }

  /**
   * État et informations de l'imprimante.
   * Contrat futur : GET /api/printer
   */
  async function getPrinter() {
    await delay();
    return { demo: true, ...DEMO_PRINTER };
  }

  /**
   * Soumet un travail d'impression.
   * Contrat futur : POST /api/print (multipart ou JSON)
   * @param {object} payload — { name, size, copies, format, orientation, color, quality }
   * @returns {Promise<{jobId: string, demo: true}>}
   */
  async function submitPrint(payload) {
    await delay(600);
    return {
      demo: true,
      jobId: 'JOB-' + Date.now().toString(36).toUpperCase(),
      received: payload
    };
  }

  /**
   * Liste des travaux.
   * Contrat futur : GET /api/jobs
   */
  async function getJobs() {
    await delay();
    return { demo: true, jobs: History.getAll() };
  }

  /**
   * Supprime un travail.
   * Contrat futur : DELETE /api/jobs/{id}
   */
  async function deleteJob(id) {
    await delay(350);
    return { demo: true, deleted: id };
  }

  return { getStatus, getPrinter, submitPrint, getJobs, deleteJob, DEMO_PRINTER, DEMO_SERVER };
})();