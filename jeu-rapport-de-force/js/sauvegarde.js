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

// L’union locale et l’union départementale ont chacune leur sauvegarde : elles ne touchent jamais à celle de Korvane
export function sauvegardeDe(vue) {
    const cle = `rapport-de-force-${vue}`;
    return {
        enregistrer(donnees) {
            try { localStorage.setItem(cle, JSON.stringify({ version: VERSION, ...donnees })); } catch { /* stockage indisponible */ }
        },
        lire() {
            try {
                const d = JSON.parse(localStorage.getItem(cle));
                return d?.version === VERSION && Array.isArray(d.journal) ? d : null;
            } catch { return null; }
        },
        effacer() {
            try { localStorage.removeItem(cle); } catch { /* idem */ }
        }
    };
}
