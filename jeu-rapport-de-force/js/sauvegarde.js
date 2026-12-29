// La partie en cours, gardée sur cet appareil (rien n’est envoyé ailleurs).
const CLE = 'rapport-de-force-partie';
const VERSION = 1;

export function enregistrer(donnees) {
    try { localStorage.setItem(CLE, JSON.stringify({ version: VERSION, ...donnees })); } catch { /* stockage indisponible */ }
}

export function lire() {
    try {
        const d = JSON.parse(localStorage.getItem(CLE));
        return d?.version === VERSION && d.partie ? d : null;
    } catch { return null; }
}

export function effacer() {
    try { localStorage.removeItem(CLE); } catch { /* idem */ }
}
