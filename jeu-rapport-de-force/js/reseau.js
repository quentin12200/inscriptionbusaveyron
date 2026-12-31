// La liaison entre les deux appareils. La bibliothèque PeerJS n'est chargée que si l'on joue à deux :
// seul, le jeu ne contacte aucun service. Son serveur gratuit sert à se trouver ; ensuite les deux
// appareils se parlent directement, ou par un relais quand le réseau ne le permet pas.

const PEERJS = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
const EMPREINTE = 'sha384-x0YgkOr/3UOZP2CRDxGW9e0Q+2Qjyr3uJrm4xU32Y7ZCNAo7Cc7bjhrZMi/dwczu';
const SILENCE = 15000; // sans nouvelles depuis ce délai, la liaison est perdue

let chargement = null;
function charger() {
    chargement ||= new Promise((ok, ko) => {
        const s = document.createElement('script');
        s.src = PEERJS;
        s.integrity = EMPREINTE;
        s.crossOrigin = 'anonymous';
        s.onload = () => ok(window.Peer);
        s.onerror = () => { chargement = null; s.remove(); ko(new Error('peerjs')); };
        document.head.append(s);
    });
    return chargement;
}

// Les essais automatiques remplacent le service public par un serveur local
const options = () => ({ ...(window.__relais || {}) });

export const codeNeuf = () => 'rdf-' + Array.from(crypto.getRandomValues(new Uint8Array(12)), (o) => (o % 36).toString(36)).join('');
export const codeValide = (code) => /^rdf-[a-z0-9]{12}$/.test(code || '');

// La voix utilise les mêmes relais que la partie : ceux que PeerJS a réglés
let relais;
export const glace = () => relais;

const DESCRIPTION = 20000; // décrire une liaison audio prend plus de place qu'un ordre du jeu
function lire(donnees, max) {
    if (typeof donnees !== 'string' || donnees.length > Math.max(max, DESCRIPTION)) return null;
    try {
        const m = JSON.parse(donnees);
        return m && typeof m === 'object' && typeof m.t === 'string' && (donnees.length <= max || m.t === 'voix') ? m : null;
    } catch { return null; }
}

// Une connexion surveillée : on sait quand l'autre ne répond plus
function suivre(conn, { max, surMessage, surFin }) {
    let vu = performance.now(), tic = vu, finie = false;
    const fin = () => {
        if (finie) return;
        finie = true;
        clearInterval(veille);
        conn.close();
        surFin();
    };
    const veille = setInterval(() => {
        const t = performance.now();
        // Notre propre page était endormie : ce silence ne dit rien de l'autre
        if (t - tic > 5000) vu = t;
        tic = t;
        if (t - vu > SILENCE) fin();
    }, 1000);
    conn.on('data', (d) => {
        const m = lire(d, max);
        if (!m || finie) return;
        vu = performance.now();
        surMessage(m);
    });
    conn.on('close', fin);
    conn.on('error', fin);
    return {
        envoyer(m) { if (!finie && conn.open) conn.send(JSON.stringify(m)); },
        fermer: fin
    };
}

// Celui ou celle qui invite garde la partie, et attend à une adresse connue
export async function heberger(code, { surEtat, surConnexion }) {
    const Peer = await charger();
    let pair, arrete = false;
    function ouvrir() {
        if (arrete) return;
        pair = new Peer(code, options());
        relais = pair.options?.config;
        pair.on('open', () => surEtat('pret'));
        pair.on('connection', (conn) => conn.on('open', () => surConnexion((recoit) => suivre(conn, { max: 2000, ...recoit }))));
        // Sur téléphone, passer par une autre application coupe le fil : on se rattache
        pair.on('disconnected', () => setTimeout(() => { if (!arrete && !pair.destroyed && pair.disconnected) pair.reconnect(); }, 1500));
        pair.on('error', (e) => {
            if (e.type === 'unavailable-id') {
                // La page vient d'être rechargée : le service n'a pas encore libéré l'adresse
                pair.destroy();
                setTimeout(ouvrir, 3000);
            } else if (pair.destroyed) {
                surEtat('erreur');
                setTimeout(ouvrir, 5000);
            } else if (e.type !== 'peer-unavailable') surEtat('erreur');
        });
    }
    ouvrir();
    return { fermer() { arrete = true; pair?.destroy(); } };
}

// Le ou la camarade rejoint, et recommence tant que la partie ne répond pas
export async function joindre(code, { surOuvert, surMessage, surCoupure }) {
    const Peer = await charger();
    let pair, liaison, arrete = false, reprise = null;
    function perdu() {
        if (arrete || reprise) return;
        liaison = null;
        surCoupure();
        reprise = setTimeout(() => { reprise = null; pair?.destroy(); ouvrir(); }, 3000);
    }
    function ouvrir() {
        if (arrete) return;
        const moi = pair = new Peer(options());
        relais = moi.options?.config;
        moi.on('open', () => {
            const conn = moi.connect(code, { reliable: true });
            // Certains réseaux ne laissent rien passer : sans réponse, on réessaie
            const patience = setTimeout(() => { if (moi === pair && !liaison) perdu(); }, 20000);
            conn.on('open', () => {
                clearTimeout(patience);
                if (moi !== pair) return;
                liaison = suivre(conn, { max: 200000, surMessage, surFin: () => { if (moi === pair) perdu(); } });
                surOuvert();
            });
        });
        moi.on('error', () => { if (moi === pair && !liaison) perdu(); });
    }
    ouvrir();
    return {
        envoyer(m) { liaison?.envoyer(m); },
        fermer() { arrete = true; clearTimeout(reprise); liaison?.fermer(); pair?.destroy(); }
    };
}
