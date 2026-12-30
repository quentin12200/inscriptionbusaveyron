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

// L’union locale a sa propre sauvegarde : elle ne touche jamais à celle de Korvane
const CLE_UL = 'rapport-de-force-ul';
export const sauvegardeUL = {
    enregistrer(donnees) {
        try { localStorage.setItem(CLE_UL, JSON.stringify({ version: VERSION, ...donnees })); } catch { /* stockage indisponible */ }
    },
    lire() {
        try {
            const d = JSON.parse(localStorage.getItem(CLE_UL));
            return d?.version === VERSION && Array.isArray(d.journal) ? d : null;
        } catch { return null; }
    },
    effacer() {
        try { localStorage.removeItem(CLE_UL); } catch { /* idem */ }
    }
};
