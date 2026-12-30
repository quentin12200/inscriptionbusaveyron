// Jouer à deux, côté hôte : inviter, recevoir un·e camarade, et lui envoyer ce qui se passe.
// La partie reste ici : l'autre appareil demande, celui-ci applique les règles.

import { heberger, codeNeuf, codeValide } from './reseau.js';
import { Camarade } from './duo.js';
import { ZONES } from './donnees.js';

const CLE = 'rapport-de-force-invitation';
const $ = (id) => document.getElementById(id);
const memoire = {
    lire() { try { return sessionStorage.getItem(CLE); } catch { return null; } },
    ecrire(v) { try { if (v) sessionStorage.setItem(CLE, v); else sessionStorage.removeItem(CLE); } catch { /* indisponible */ } }
};

export function creerHote({ ui, foule, etat, partie, pret, chefPres, rondes }) {
    let code = null, serveur = null, liaison = null, camarade = null, avatar = null;
    let cle = null, accueilli = null, finEnvoyee = false, tic = 0;

    const lien = () => `${location.origin}${location.pathname}?rejoindre=${code}`;
    const dire = (texte) => { $('i-etat').textContent = texte; };

    async function ouvrir() {
        if (serveur) return;
        serveur = 'en cours';
        const demande = code;
        try {
            const s = await heberger(demande, {
                surEtat: (e) => {
                    if (e === 'pret' && !liaison) dire('Le lien est prêt. En attente de ton camarade…');
                    if (e === 'erreur') dire('Le service de mise en relation ne répond pas. On réessaie…');
                },
                surConnexion: (brancher) => {
                    const l = brancher({ surMessage: (m) => recevoir(l, m), surFin: () => parti(l) });
                }
            });
            if (demande !== code) s.fermer();
            else serveur = s;
        } catch {
            serveur = null;
            dire('Impossible de charger la mise en relation. Vérifie ta connexion, puis réessaie.');
        }
    }

    function inviter() {
        if (!code) {
            code = codeNeuf();
            memoire.ecrire(code);
        }
        $('i-lien').value = lien();
        $('i-partager').hidden = !navigator.share;
        if (!liaison) dire(serveur && serveur !== 'en cours' ? 'Le lien est prêt. En attente de ton camarade…' : 'Préparation du lien…');
        ui.ouvrirPanneau('invitation');
        ouvrir();
    }

    function arreter() {
        const l = liaison;
        code = null;
        memoire.ecrire(null);
        if (serveur && serveur !== 'en cours') serveur.fermer();
        serveur = null;
        l?.fermer();
        ui.fermerPanneau();
    }

    function accueillir() {
        const p = partie();
        const retour = !!p.camarade;
        camarade.arriver(p);
        accueilli = p;
        finEnvoyee = false;
        const z = ZONES.find((x) => x.id === camarade.zone);
        if (!avatar) avatar = foule.ajouterPilote('camarade', z.x, z.z);
        else avatar.but = { x: z.x, z: z.z, yaw: 0 };
        liaison.envoyer({ t: 'bienvenue', nom: camarade.nom, zone: camarade.zone });
        envoyerEtat();
        if (retour) ui.message(`👥 ${camarade.nom} est avec vous.`, 'bien');
        dire(`${camarade.nom} joue avec toi. Tu peux fermer cette fenêtre.`);
    }

    function envoyerEtat() {
        if (!liaison || !accueilli) return;
        liaison.envoyer({ t: 'etat', partie: accueilli.exporter(), rdv: camarade.rendezVous, manif: !!etat.manif });
    }

    function parti(l) {
        if (l !== liaison) return;
        liaison = null;
        accueilli = null;
        if (avatar) avatar.but = { x: 0, z: 600, yaw: 0 };
        if (camarade) {
            camarade.montrer(null);
            camarade.rendezVous = null;
            ui.message(`${camarade.nom} s’est déconnecté·e. Le lien reste valable.`);
            dire(`${camarade.nom} s’est déconnecté·e. Le lien reste valable.`);
        }
    }

    function recevoir(l, m) {
        if (m.t === 'bonjour') {
            const sienne = String(m.cle ?? '').slice(0, 40);
            // Une seule personne invitée : la même peut revenir, pas une autre en même temps
            if (liaison && liaison !== l && sienne !== cle) {
                l.envoyer({ t: 'refus' });
                setTimeout(() => l.fermer(), 1000);
                return;
            }
            const ancienne = liaison;
            liaison = l;
            if (ancienne && ancienne !== l) ancienne.fermer();
            if (!camarade || sienne !== cle) camarade = new Camarade(m);
            cle = sienne;
            accueilli = null;
            if (pret()) accueillir();
            else l.envoyer({ t: 'attente' });
            return;
        }
        if (l !== liaison || !accueilli) return;
        if (m.t === 'pos') {
            const [x, z, yaw] = [m.x, m.z, m.yaw].map(Number);
            if (avatar && [x, z, yaw].every(Number.isFinite) && Math.abs(x) < 200 && Math.abs(z) < 300) avatar.but = { x, z, yaw };
            return;
        }
        if (m.t === 'fermer') { camarade.montrer(null); return; }
        const p = accueilli;
        let reponse = null;
        if (p.fin) reponse = camarade.montrer(p.info('La négociation est finie', 'Attends que la partie reprenne.'));
        else if (m.t === 'choisir') reponse = camarade.choisir(p, m.n, m.ids);
        else reponse = camarade.demander(p, m, { chefPres: (x) => chefPres(foule.nommes.get(x.id)) });
        if (reponse) {
            envoyerEtat();
            l.envoyer(reponse);
        }
    }

    // Positions dix fois par seconde, l'état de la partie une fois par seconde
    setInterval(() => {
        tic++;
        if (!liaison) return;
        if (!accueilli || accueilli !== partie()) {
            if (pret() && camarade) accueillir();
            else if (tic % 20 === 0) liaison.envoyer({ t: 'attente' });
            return;
        }
        const { x, z, yaw } = foule.joueur;
        liaison.envoyer({ t: 'pos', x, z, yaw, pause: etat.pause, chefs: rondes.map((r) => [r.ag.x, r.ag.z, r.ag.yaw]) });
        if (tic % 10 === 0) envoyerEtat();
        const f = accueilli.fin;
        if (f && !finEnvoyee) {
            finEnvoyee = true;
            liaison.envoyer({ t: 'fin', titre: f.titre, texte: f.texte });
        }
    }, 100);

    $('i-copier').addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(lien()); dire('Lien copié : envoie-le à ton camarade.'); }
        catch { $('i-lien').select(); dire('Sélectionne le lien et copie-le.'); }
    });
    $('i-partager').addEventListener('click', () => {
        navigator.share({ title: 'Rapport de force', text: 'Viens jouer avec moi : on monte la CGT chez Korvane.', url: lien() }).catch(() => {});
    });
    $('i-arreter').addEventListener('click', arreter);

    // La page a été rechargée pendant une invitation : le même lien reprend
    const garde = memoire.lire();
    if (codeValide(garde)) { code = garde; ouvrir(); }

    return {
        inviter,
        relayer(m) { if (accueilli) liaison?.envoyer(m); },
        get rendezVous() { return liaison ? camarade?.rendezVous : null; },
        get etiquette() { return liaison && accueilli && avatar ? { ag: avatar, nom: camarade.nom } : null; }
    };
}
