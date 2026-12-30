// Jouer à deux, côté hôte : inviter, recevoir un·e camarade, et lui envoyer ce qui se passe.
// La partie reste ici : l'autre appareil demande, celui-ci applique les règles.

import { heberger, codeNeuf, codeValide } from './reseau.js';
import { Camarade, titreAssemblee, tenirAssemblee, suivreAssemblee } from './duo.js';
import { ZONES } from './donnees.js';

const CLE = 'rapport-de-force-invitation';
const $ = (id) => document.getElementById(id);
const de = (nom) => (/^[aeiouyàâéèêëîïôûh]/i.test(nom) ? `d’${nom}` : `de ${nom}`);
const info = (titre, texte) => ({ genre: 'action', titre, texte, choix: [{ id: 'ok', label: 'Continuer' }] });
const conclusion = (f, vote) => ({ genre: 'action', titre: f.titre, texte: f.texte, sousTexte: f.sousTexte, lignes: f.lignes, vote, choix: [{ id: 'ok', label: 'Continuer' }] });
const ACCORD = 'À deux, une assemblée ne se tient que si vous êtes d’accord.';
const ENSEMBLE = 'C’est à deux que cela se décide.';
const memoire = {
    lire() { try { return sessionStorage.getItem(CLE); } catch { return null; } },
    ecrire(v) { try { if (v) sessionStorage.setItem(CLE, v); else sessionStorage.removeItem(CLE); } catch { /* indisponible */ } }
};

export function creerHote({ ui, foule, etat, partie, pret, chefPres, rondes, entendre }) {
    let code = null, serveur = null, liaison = null, camarade = null, avatar = null;
    let cle = null, accueilli = null, finEnvoyee = false, tic = 0, rang = 0;
    let demande = null;     // j’attends sa réponse
    let proposition = null; // sa proposition attend le mien
    let animee = null;      // l’assemblée qu’il ou elle anime
    let finir = () => {};   // ce qui la termine
    let question = null;    // son choix attend ma réponse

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
        p.aDeux = true; // certains choix se font à deux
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

    // ---------- Mettre d'accord les deux avant une assemblée ----------
    function demander(message, attente, oui, non) {
        demande = { n: ++rang, attente, oui, non };
        liaison.envoyer({ ...message, n: rang });
        return attente;
    }

    const enAttente = (texte, retrait, retirer) => ({
        genre: 'action', titre: `En attente ${de(camarade.nom)}`, texte, sousTexte: ENSEMBLE,
        choix: [{ id: 'non', label: retrait }],
        suite: () => {
            demande = null;
            liaison?.envoyer({ t: 'annulation' });
            return retirer();
        }
    });

    function convoquer(id, tenir, reporter = () => {}) {
        const titre = titreAssemblee(id);
        const attente = enAttente(`Tu proposes : ${titre}.`, 'Annuler', () => { reporter(); return null; });
        return demander({ t: 'convocation', titre }, attente, () => {
            const fiche = tenir();
            if (!fiche) {
                liaison.envoyer({ t: 'levee' });
                ui.remplacer(attente, info(titre, 'Ce n’est plus possible pour le moment.'));
                return;
            }
            // C’est moi qui anime : sa fenêtre attend la conclusion
            ui.remplacer(attente, suivreAssemblee(fiche, (f, vote) => {
                liaison?.envoyer(f ? { t: 'issue', titre: f.titre, texte: f.texte, sousTexte: f.sousTexte, lignes: f.lignes, vote } : { t: 'levee' });
                envoyerEtat();
            }, monChoix));
            envoyerEtat();
        }, () => {
            reporter();
            ui.remplacer(attente, info(`${camarade.nom} préfère attendre`, 'Pas d’assemblée sans accord. Parlez-en, et relancez plus tard.'));
        });
    }

    // J’anime, et ce choix-là se fait à deux
    function monChoix(texte, oui, non) {
        if (!liaison || !accueilli) return oui();
        const attente = enAttente(`Tu proposes : ${texte}.`, 'Proposer un autre nom', non);
        return demander({ t: 'accord', question: texte }, attente,
            () => { ui.remplacer(attente, oui()); envoyerEtat(); },
            () => ui.remplacer(attente, non()));
    }

    // Sa réponse : sans son accord, rien ne se fait
    function avis(m) {
        const d = demande;
        if (!d || m.n !== d.n) return;
        demande = null;
        if (m.oui === true) d.oui();
        else d.non();
    }

    // Il ou elle anime, et ce choix-là se fait à deux
    function sonChoix(l, texte, oui, non) {
        let dessous = null;
        const fenetre = {
            genre: 'action', titre: `${camarade.nom} propose un nom`, texte: `${texte}.`, sousTexte: ENSEMBLE,
            choix: [{ id: 'oui', label: '✋ D’accord' }, { id: 'non', label: 'Pas d’accord' }],
            suite: ([c]) => {
                question = null;
                if (l === liaison && accueilli) {
                    const fiche = camarade.sansPerdreSesReperes(accueilli, c === 'oui' ? oui : non);
                    envoyerEtat();
                    l.envoyer(camarade.montrer(fiche));
                }
                return animee ? dessous : null;
            }
        };
        question = fenetre;
        // La fenêtre « … anime l’assemblée » laisse passer la question devant elle
        if (animee && ui.fiche === animee) { dessous = animee; ui.remplacer(animee, fenetre); }
        else ui.ouvrir(fenetre);
        return {
            genre: 'action', titre: 'En attente de Rémi', texte: `Tu proposes : ${texte}.`, sousTexte: ENSEMBLE,
            choix: [{ id: 'revenir', label: 'Proposer un autre nom' }],
            suite: () => { retirerQuestion(); return non(); }
        };
    }

    function retirerQuestion() {
        if (question) ui.remplacer(question, null);
        question = null;
    }

    // Sa proposition : j'accepte ou non ; si oui, c'est lui ou elle qui anime
    function proposer(l, id) {
        const nom = camarade.nom, titre = titreAssemblee(id);
        if (!titre) return;
        const refuser = (texte) => l.envoyer({ t: 'refusee', titre, texte });
        if (demande || proposition || animee) { refuser('Une assemblée se prépare déjà : une à la fois.'); return; }
        const fiche = {
            genre: 'action', titre: `${nom} propose une assemblée`, texte: `${titre}.`, sousTexte: ACCORD,
            choix: [{ id: 'oui', label: '✋ D’accord, on la tient' }, { id: 'non', label: 'Pas maintenant' }],
            suite: ([c]) => {
                proposition = null;
                if (l !== liaison || !accueilli) return null;
                if (c !== 'oui') { refuser('Rémi préfère attendre. Parlez-en, et proposez à nouveau plus tard.'); return null; }
                const assemblee = tenirAssemblee(accueilli, id);
                if (!assemblee) {
                    refuser('Ce n’est plus possible pour le moment.');
                    return info(titre, 'Ce n’est plus possible pour le moment.');
                }
                const attente = { genre: 'action', titre: `${nom} anime l’assemblée`, texte: `${titre}.`, choix: [{ id: 'ok', label: 'Continuer à jouer' }] };
                let aVoir = attente, affichee = false;
                animee = attente;
                finir = (f, vote) => {
                    animee = null;
                    retirerQuestion();
                    foule.defiler();
                    const fin = f ? conclusion(f, vote) : info('Assemblée levée', 'Aucune décision cette fois.');
                    if (affichee) ui.remplacer(attente, fin);
                    else aVoir = fin;
                };
                const suivie = suivreAssemblee(assemblee, (f, vote) => finir(f, vote), (texte, oui, non) => sonChoix(l, texte, oui, non));
                if (animee && avatar) foule.rassembler(avatar.x, avatar.z);
                l.envoyer(camarade.montrer(suivie));
                envoyerEtat();
                affichee = true;
                return aVoir;
            }
        };
        proposition = fiche;
        ui.ouvrir(fiche);
    }

    // La liaison tombe : ce qui attendait une réponse s'arrête
    function interrompre() {
        const nom = camarade?.nom;
        if (demande) ui.remplacer(demande.attente, info(`${nom} n’est plus là`, 'Tu peux relancer quand tu veux.'));
        retirerQuestion();
        if (proposition) ui.remplacer(proposition, null);
        if (animee) {
            foule.defiler();
            ui.remplacer(animee, info('Assemblée interrompue', `${nom} s’est déconnecté·e.`));
        }
        demande = proposition = animee = null;
    }

    function parti(l) {
        if (l !== liaison) return;
        liaison = null;
        if (accueilli) accueilli.aDeux = false;
        accueilli = null;
        interrompre();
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
            if (ancienne && ancienne !== l) interrompre();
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
        if (m.t === 'parole') { entendre(m.texte); return; }
        if (m.t === 'pos') {
            const [x, z, yaw] = [m.x, m.z, m.yaw].map(Number);
            if (avatar && [x, z, yaw].every(Number.isFinite) && Math.abs(x) < 200 && Math.abs(z) < 300) avatar.but = { x, z, yaw };
            return;
        }
        if (m.t === 'fermer') {
            camarade.montrer(null);
            if (animee) finir(null); // fenêtre abandonnée en pleine assemblée
            return;
        }
        if (m.t === 'avis') { avis(m); return; }
        if (m.t === 'proposer') { if (!accueilli.fin) proposer(l, String(m.id ?? '')); return; }
        if (m.t === 'retirer') {
            if (proposition) ui.remplacer(proposition, null);
            proposition = null;
            return;
        }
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
        liaison.envoyer({ t: 'pos', x, z, yaw, pause: etat.pause, reunion: foule.mode === 'rassemblement' ? foule.centre : null, chefs: rondes.map((r) => [r.ag.x, r.ag.z, r.ag.yaw]) });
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
        convoquer,
        // Quelqu'un joue avec moi en ce moment : les assemblées se décident à deux
        get actif() { return !!(liaison && accueilli); },
        relayer(m) { if (accueilli) liaison?.envoyer(m); },
        parler(texte) { if (accueilli) liaison?.envoyer({ t: 'parole', texte }); },
        get rendezVous() { return liaison ? camarade?.rendezVous : null; },
        get etiquette() { return liaison && accueilli && avatar ? { ag: avatar, nom: camarade.nom } : null; }
    };
}
