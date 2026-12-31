// Parler à voix haute quand on joue à plusieurs. La voix va d’un appareil à l’autre (ou par le même
// relais que la partie si le réseau l’exige), et rien n’est enregistré. Par la partie ne passent que
// les quelques messages qui servent à se trouver.
//
// Chacun·e a un numéro (0 : Rémi), et un jeton qui change quand sa liaison est refaite. La liste des
// présent·es vient de l’hôte : [numéro, prénom, micro ouvert, jeton]. Deux appareils ne se relient que
// si l’un des deux au moins a ouvert son micro ; le plus petit numéro appelle. Ouvrir ou couper
// son micro ne fait ensuite que brancher ou débrancher la piste, sans refaire la liaison.

const REGLAGES_MICRO = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
const SEUIL = 0.02; // niveau sonore à partir duquel on dit que quelqu’un parle
const GESTES = ['touchend', 'pointerup', 'click', 'keydown'];

const explication = (e) => {
    if (e?.name === 'NotAllowedError' || e?.name === 'SecurityError') return 'Micro refusé : autorise-le dans les réglages de ton navigateur pour parler. Tu entends quand même les autres.';
    if (e?.name === 'NotFoundError' || e?.name === 'OverconstrainedError') return 'Aucun micro trouvé sur cet appareil. Tu entends quand même les autres.';
    return 'Le micro ne répond pas : une autre application l’utilise peut-être. Réessaie.';
};

// « signaler(numéro, message) » : porter un message à un·e autre ; « annoncer(micro) » : dire à l’hôte si mon micro est ouvert
export function creerVoix({ signaler, annoncer = () => {}, glace = () => undefined }) {
    let moi = null, monJeton = null, liste = [];
    let piste = null, demande = false, essai = 0;
    let finInfo = 0, veille = 0;
    const liens = new Map(); // numéro → la liaison audio avec cette personne
    const parlent = new Set();

    // ---------- Ce que l’on voit ----------
    const creer = (type, classe, texte = '') => {
        const e = document.createElement(type);
        e.className = classe;
        e.textContent = texte;
        return e;
    };
    const boite = creer('div', 'v-boite');
    boite.id = 'voix';
    boite.hidden = true;
    const qui = creer('p', 'v-qui');
    const info = creer('p', 'v-info');
    info.setAttribute('role', 'status');
    const ecouter = creer('button', 'v-ecouter', '🔈 Touche pour entendre');
    const bouton = creer('button', 'v-micro');
    ecouter.type = bouton.type = 'button';
    ecouter.hidden = true;
    boite.append(qui, info, ecouter, bouton);

    // Avec les autres commandes ; par-dessus quand une fenêtre est ouverte, pour parler pendant une assemblée
    function placer() {
        const devant = !boite.hidden && !!document.querySelector('.voile:not([hidden])');
        const parent = (!devant && document.querySelector('.commandes')) || document.body;
        if (boite.parentNode !== parent) parent.prepend(boite);
        boite.classList.toggle('devant', devant);
        document.body.classList.toggle('voix-devant', devant);
    }
    const fenetres = new MutationObserver(placer);
    for (const v of document.querySelectorAll('.voile')) fenetres.observe(v, { attributes: true, attributeFilter: ['hidden'] });
    // La fenêtre laisse en bas juste la place qu’il faut
    new ResizeObserver(() => document.documentElement.style.setProperty('--voix', `${boite.offsetHeight}px`)).observe(boite);

    function dire(texte) {
        info.textContent = texte;
        clearTimeout(finInfo);
        finInfo = setTimeout(() => { info.textContent = ''; dessiner(); }, 9000);
    }

    function dessiner() {
        const seul = liste.length < 2;
        const etaitCachee = boite.hidden;
        boite.hidden = seul && !info.textContent;
        bouton.hidden = seul;
        bouton.textContent = piste ? '🔴 Micro ouvert · couper' : demande ? '🎙️ Autorise le micro…' : '🎙️ Activer mon micro';
        bouton.setAttribute('aria-pressed', String(!!piste));
        const ouverts = seul ? [] : liste.filter(([n, , micro]) => (n === moi ? !!piste : micro));
        const texte = ouverts.map(([n, nom]) => [n === moi ? 'Toi' : nom, parlent.has(n)]);
        const signature = JSON.stringify(texte);
        if (qui.dataset.signature !== signature) {
            qui.dataset.signature = signature;
            qui.replaceChildren(...texte.map(([nom, parle]) => creer('span', parle ? 'parle' : '', `${parle ? '🔊' : '🎙️'} ${nom}`)));
        }
        ecouter.hidden = seul || ![...liens.values()].some((l) => l.bloque);
        if (etaitCachee !== boite.hidden || !boite.parentNode) placer();
    }

    // ---------- Entendre : certains navigateurs (iPhone) attendent un geste ----------
    function jouer(lien) {
        if (!lien.audio.srcObject) return;
        lien.audio.play().then(() => { lien.bloque = false; dessiner(); }, (e) => {
            if (e?.name === 'NotAllowedError') { lien.bloque = true; dessiner(); }
        });
    }
    const surGeste = () => { for (const l of liens.values()) if (l.bloque || l.audio.paused) jouer(l); };
    for (const g of GESTES) window.addEventListener(g, surGeste, true);

    // ---------- Les liaisons audio ----------
    const envoyer = (n, lien, message) => { if (liens.get(n) === lien) signaler(n, { ...message, j: monJeton, pour: lien.jeton }); };
    // Les messages d’une même liaison se traitent un par un
    const enFile = (lien, faire) => { lien.file = lien.file.then(faire).catch(() => {}); };

    function fermer(n) {
        const lien = liens.get(n);
        if (!lien) return;
        liens.delete(n);
        parlent.delete(n);
        lien.pc.close();
        lien.audio.srcObject = null;
        lien.audio.remove();
    }

    function relier(n, jeton, appelle) {
        let pc;
        try { pc = new RTCPeerConnection(glace()); } catch { return null; }
        const audio = creer('audio', 'v-audio');
        audio.autoplay = true;
        audio.setAttribute('playsinline', '');
        audio.dataset.de = String(n);
        document.body.append(audio);
        const lien = { jeton, pc, audio, emetteur: null, file: Promise.resolve(), candidats: [], bloque: false };
        liens.set(n, lien);
        pc.onicecandidate = ({ candidate }) => { if (candidate) envoyer(n, lien, { candidate: candidate.toJSON() }); };
        pc.ontrack = ({ track }) => { audio.srcObject = new MediaStream([track]); jouer(lien); };
        if (appelle) {
            lien.emetteur = pc.addTransceiver(piste || 'audio', { direction: 'sendrecv' }).sender;
            pc.onnegotiationneeded = () => enFile(lien, async () => {
                await pc.setLocalDescription(await pc.createOffer());
                envoyer(n, lien, { sdp: pc.localDescription.toJSON() });
            });
            // Le réseau a changé (wifi quitté, par exemple) : on cherche un autre chemin
            pc.onconnectionstatechange = () => {
                if (pc.connectionState === 'failed') setTimeout(() => { if (liens.get(n) === lien) pc.restartIce(); }, 3000);
            };
        }
        return lien;
    }

    function brancher() {
        for (const l of liens.values()) l.emetteur?.replaceTrack(piste).catch(() => {});
    }

    // ---------- Le micro : jamais ouvert sans avoir touché le bouton ----------
    function couperMicro() {
        essai++; // une autorisation encore en attente ne servira plus
        demande = false;
        if (!piste) return false;
        piste.onended = null;
        piste.stop();
        piste = null;
        brancher();
        annoncer(false);
        return true;
    }

    async function ouvrirMicro() {
        if (!navigator.mediaDevices?.getUserMedia) { dire('Ce navigateur ne donne pas accès au micro. Tu entends quand même les autres.'); dessiner(); return; }
        demande = true;
        const mien = ++essai;
        info.textContent = '';
        dessiner();
        let flux = null, refus = null;
        try { flux = await navigator.mediaDevices.getUserMedia({ audio: REGLAGES_MICRO }); } catch (e) { refus = e; }
        // Entre-temps : resté·e seul·e, liaison perdue ou second toucher
        if (mien !== essai) { flux?.getTracks().forEach((t) => t.stop()); return; }
        demande = false;
        piste = flux?.getAudioTracks()[0] || null;
        if (!piste) dire(explication(refus));
        else {
            piste.onended = () => { couperMicro(); dire('Le micro s’est coupé. Touche le bouton pour le rouvrir.'); dessiner(); };
            brancher();
            annoncer(true);
            dire('Les autres t’entendent. Rien n’est enregistré.');
            surGeste();
        }
        dessiner();
    }

    bouton.addEventListener('click', () => {
        bouton.blur();
        if (piste || demande) { couperMicro(); info.textContent = ''; dessiner(); }
        else ouvrirMicro();
    });

    // Qui parle en ce moment
    async function niveaux() {
        const entendus = new Set();
        for (const [n, l] of liens) {
            let stats;
            try { stats = await l.pc.getStats(); } catch { continue; }
            stats.forEach((s) => {
                if (s.kind !== 'audio' || !(s.audioLevel > SEUIL)) return;
                if (s.type === 'inbound-rtp') entendus.add(n);
                if (s.type === 'media-source' && piste) entendus.add(moi);
            });
        }
        parlent.clear();
        for (const n of entendus) parlent.add(n);
        dessiner();
    }

    function tout() {
        for (const n of [...liens.keys()]) fermer(n);
    }

    function suivreNiveaux() {
        if (liens.size && !veille) veille = setInterval(niveaux, 300);
        else if (!liens.size && veille) { clearInterval(veille); veille = 0; parlent.clear(); }
    }

    function seul() {
        const ouvert = !!piste;
        liste = [];
        tout();
        couperMicro();
        if (ouvert) dire('Plus personne avec toi : micro coupé.');
        suivreNiveaux();
        dessiner();
    }

    return {
        get micro() { return !!piste; },

        // La liste des présent·es, moi compris : on la redonne à chaque changement
        participants(numero, qui) {
            if (!Array.isArray(qui)) return;
            const mienne = qui.find((p) => p[0] === numero);
            if (!mienne || qui.length < 2) { if (liste.length) seul(); return; }
            if (numero !== moi || mienne[3] !== monJeton) tout();
            moi = numero;
            monJeton = mienne[3];
            if (liste.length < 2) info.textContent = '';
            liste = qui;
            for (const [n, l] of liens) if (!qui.some((p) => p[0] === n && p[3] === l.jeton)) fermer(n);
            for (const [n, , micro, jeton] of qui) if (n > moi && !liens.has(n) && (micro || piste || mienne[2])) relier(n, jeton, true);
            if (!!mienne[2] !== !!piste) annoncer(!!piste);
            suivreNiveaux();
            dessiner();
        },

        // Un message d’une autre personne, pour établir la liaison audio
        signal(n, s) {
            const autre = liste.find((p) => p[0] === n);
            if (!autre || !s || s.j !== autre[3] || s.pour !== monJeton) return;
            const lien = liens.get(n) || (n < moi && s.sdp?.type === 'offer' ? relier(n, autre[3], false) : null);
            if (!lien) return;
            suivreNiveaux();
            const { pc } = lien;
            enFile(lien, async () => {
                if (s.sdp) {
                    await pc.setRemoteDescription(s.sdp);
                    if (s.sdp.type === 'offer') {
                        const [t] = pc.getTransceivers();
                        t.direction = 'sendrecv';
                        lien.emetteur = t.sender;
                        await t.sender.replaceTrack(piste);
                        await pc.setLocalDescription(await pc.createAnswer());
                        envoyer(n, lien, { sdp: pc.localDescription.toJSON() });
                    }
                    for (const c of lien.candidats.splice(0)) await pc.addIceCandidate(c).catch(() => {});
                } else if (s.candidate) {
                    if (pc.remoteDescription) await pc.addIceCandidate(s.candidate);
                    else lien.candidats.push(s.candidate);
                }
            });
        },

        // La liaison avec la partie est perdue : tout se referme, le micro aussi
        couper() { if (liste.length) seul(); else couperMicro(); }
    };
}
