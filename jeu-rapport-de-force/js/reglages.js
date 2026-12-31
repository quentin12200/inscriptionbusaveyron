// Réglages de l'écran, mémorisés sur l'appareil et partagés par les deux points de vue.

export const tactile = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
export const modeste = tactile || Math.min(window.innerWidth, window.innerHeight) < 600 || (navigator.hardwareConcurrency || 8) <= 4;

export const reglages = { reflets: true, flou: true, halo: true, ombres: !modeste, pluie: true, particules: true, fine: !modeste, son: true, persos: true, plan: false };
try { Object.assign(reglages, JSON.parse(localStorage.getItem('rapport-de-force') || '{}')); } catch { /* stockage indisponible */ }
export const memoriser = () => { try { localStorage.setItem('rapport-de-force', JSON.stringify(reglages)); } catch { /* idem */ } };
