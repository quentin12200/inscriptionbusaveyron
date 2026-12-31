// Jouer à plusieurs, côté invité : un·e syndiqué·e de base de Korvane. La partie est chez l'hôte ;
// cet écran en reçoit une copie, et demande à l'hôte de faire ce que l'on choisit.

import { joindre, codeValide, glace } from './reseau.js';
import { creerVoix } from './voix.js';
import { Partie } from './jeu.js';
import { nettoyerNom, zoneConnue, assembleesPossibles, titreAssemblee } from './duo.js';
import { ZONES } from './donnees.js';

const CLE = 'rapport-de-force-moi';
const $ = (id) => document.getElementById(id);

function identite() {
    try {
        const d = JSON.parse(sessionStorage.getItem(CLE));
        if (d?.cle) return d;
    } catch { /* première visite */ }
    return { cle: crypto.getRandomValues(new Uint32Array(2)).join('-'), nom: '', zone: 'montage' };
}

export function creerInvite({ code, ui, foule, etat, partie, remplacer, entrer, rondes, entendre }) {
    const moi = identite();
    let liaison = null, entre = false, visee = null, rdv = null, fenetre = null, abandon = false;
    let remi = null, effets = [], enPause = false, pret = false;
    let annee = null; // « graine-année » de la partie affichée
    let convocation = null, attenteVote = null, assemblee = null, proposition = null, coupe = false;
    const autres = new Map(); // les autres camarades : numéro → { ag, nom, present }
    const presents = () => [...autres.values()].filter((a) => a.present);

    const dire = (texte) => { $('j-etat').textContent = texte; };
    const envoyer = (m) => liaison?.envoyer(m);
    const voix = creerVoix({ glace, signaler: (a, s) => envoyer({ t: 'voix', a, s }), annoncer: (micro) => envoyer({ t: 'voix', micro }) });

    // ---------- L'accueil : un prénom, un service ----------
    for (const bloc of document.querySelectorAll('#accueil .vues, #accueil [data-vue], #b-commencer, #b-continuer, #b-inviter, #b-inviter-pause, #b-recommencer')) bloc.hidden = true;
    $('bloc-invite').hidden = false;
    $('b-rejoindre').hidden = false;
    $('j-nom').value = moi.nom;
    $('j-zone').replaceChildren(...ZONES.map((z) => new Option(z.nom, z.id)));
    $('j-zone').value = zoneConnue(moi.zone);
    if (!codeValide(code)) dire('Ce lien d’invitation est incomplet. Demande à ton camarade de le renvoyer.');

    $('j-nom').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('b-rejoindre').click(); });
    // La page s’est rechargée pour suivre une nouvelle partie : on rejoint sans rien redemander
    if (moi.retour) {
        delete moi.retour;
        const attendreLaVille = setInterval(() => {
            if ($('b-rejoindre').disabled) return;
            clearInterval(attendreLaVille);
            $('b-rejoindre').click();
        }, 300);
    }

    $('b-rejoindre').addEventListener('click', async () => {
        moi.nom = nettoyerNom($('j-nom').value);
        moi.zone = zoneConnue($('j-zone').value);
        try { sessionStorage.setItem(CLE, JSON.stringify(moi)); } catch { /* indisponible */ }
        $('b-rejoindre').disabled = true;
        dire('Connexion à la partie…');
        try {
            liaison = await joindre(code, {
                surOuvert: () => envoyer({ t: 'bonjour', nom: moi.nom, zone: moi.zone, cle: moi.cle }),
                surMessage: recevoir,
                surCoupure: () => {
                    coupe = true;
                    voix.couper();
                    fermerFenetre();
                    for (const f of [convocation, attenteVote, assemblee]) if (f) ui.remplacer(f, null);
                    convocation = attenteVote = assemblee = proposition = null;
                    if (entre) ui.message('Connexion perdue avec Rémi : on réessaie…', 'patron');
                    else dire('La partie ne répond pas. Demande à ton camarade de garder son jeu à l’écran. On réessaie…');
                }
            });
        } catch {
            $('b-rejoindre').disabled = false;
            dire('Impossible de charger la mise en relation. Vérifie ta connexion, puis réessaie.');
        }
    });

    // Sa place, dix fois par seconde
    setInterval(() => {
        if (!entre) return;
        const { x, z, yaw } = foule.joueur;
        envoyer({ t: 'pos', x, z, yaw });
    }, 100);

    // ---------- Les fenêtres : écrites chez l'hôte, choisies ici ----------
    function attente(titre) {
        abandon = false;
        fenetre = { genre: 'dialogue', titre, texte: '…', choix: [{ id: 'non', label: 'Fermer' }], suite: () => { abandon = true; envoyer({ t: 'fermer' }); return null; } };
        return fenetre;
    }

    function fermerFenetre() {
        if (ui.fiche && ui.fiche === fenetre) ui.fermer();
        fenetre = null;
    }

    function afficher({ n, fiche }) {
        if (abandon) { abandon = false; return; }
        if (!fiche) { fermerFenetre(); return; }
        const f = {
            ...fiche,
            suite: (ids) => {
                if (fiche.fin) { envoyer({ t: 'fermer' }); return null; }
                envoyer({ t: 'choisir', n, ids });
                return attente(fiche.titre);
            }
        };
        if (ui.fiche && ui.fiche === fenetre) { ui.fiche = f; ui.afficher(); } else ui.ouvrir(f);
        fenetre = f;
    }

    function demander(t, id, titre) {
        if (ui.bloque) return;
        envoyer({ t, id });
        ui.ouvrir(attente(titre));
    }

    // ---------- Les assemblées : la majorité décide ----------
    function convoquer({ n, titre, qui, regle }) {
        convocation = {
            genre: 'action', titre: `${qui} ${qui === 'Rémi' ? 'convoque' : 'propose'} une assemblée`, texte: `${titre}.`,
            sousTexte: regle,
            choix: [{ id: 'oui', label: '✋ D’accord, on la tient' }, { id: 'non', label: 'Pas maintenant' }],
            suite: ([c]) => {
                convocation = null;
                envoyer({ t: 'avis', n, oui: c === 'oui' });
                if (c !== 'oui') return null;
                attenteVote = {
                    genre: 'action', titre: 'Vote en cours', texte: `Tu es pour : ${titre}.`, sousTexte: regle,
                    choix: [{ id: 'ok', label: 'Continuer à jouer' }],
                    suite: () => { attenteVote = null; return null; }
                };
                return attenteVote;
            }
        };
        ui.ouvrir(convocation);
    }

    // La majorité est pour : quelqu’un anime
    function tenir({ titre, qui }) {
        assemblee = { genre: 'action', titre: `${qui} anime l’assemblée`, texte: `${titre}.`, choix: [{ id: 'ok', label: 'Continuer à jouer' }] };
        if (attenteVote) ui.remplacer(attenteVote, assemblee);
        else ui.ouvrir(assemblee);
        attenteVote = null;
    }

    function proposer(id) {
        if (ui.bloque) return;
        envoyer({ t: 'proposer', id });
        abandon = false;
        proposition = fenetre = {
            genre: 'action', titre: presents().length ? 'En attente des camarades' : 'En attente de Rémi', texte: `Tu proposes : ${titreAssemblee(id)}.`,
            sousTexte: 'La majorité décide ; à deux, il faut les deux.',
            choix: [{ id: 'non', label: 'Annuler' }],
            suite: () => { proposition = fenetre = null; envoyer({ t: 'retirer' }); return null; }
        };
        ui.ouvrir(proposition);
    }

    // Qui prend la tête : ma voix aussi
    function demanderAccord({ n, question, qui, regle }) {
        let dessous = null;
        convocation = {
            genre: 'action', titre: `${qui} propose un nom`, texte: `${question}.`, sousTexte: regle,
            choix: [{ id: 'oui', label: '✋ D’accord' }, { id: 'non', label: 'Pas d’accord' }],
            suite: ([c]) => {
                convocation = null;
                envoyer({ t: 'avis', n, oui: c === 'oui' });
                return dessous;
            }
        };
        if (assemblee && ui.fiche === assemblee) { dessous = assemblee; ui.remplacer(assemblee, convocation); }
        else ui.ouvrir(convocation);
        convocation.dessous = dessous;
    }

    // Le vote est clos sans moi, ou la proposition est retirée
    function annuler() {
        if (convocation) ui.remplacer(convocation, convocation.dessous || null);
        if (attenteVote) ui.remplacer(attenteVote, null);
        convocation = attenteVote = null;
    }

    const conclure = (m) => ({ genre: 'action', titre: String(m.titre), texte: String(m.texte), sousTexte: m.sousTexte, lignes: m.lignes, vote: m.vote, choix: [{ id: 'ok', label: 'Continuer' }] });

    // Les autres camarades, là où ils et elles sont
    function placer(liste) {
        const vus = new Set();
        for (const [num, nom, x, z, yaw] of liste) {
            let a = autres.get(num);
            if (!a) {
                const ag = foule.ajouterPilote('camarade', x, z);
                if (!ag) continue;
                foule.incarner(ag, nettoyerNom(nom));
                autres.set(num, a = { ag });
            }
            Object.assign(a, { nom: nettoyerNom(nom), present: true });
            a.ag.but = { x, z, yaw };
            vus.add(num);
        }
        for (const [num, a] of autres) if (a.present && !vus.has(num)) { a.present = false; a.ag.but = { x: 0, z: 600, yaw: 0 }; }
    }

    // ---------- Ce qui arrive de l'hôte ----------
    function recevoir(m) {
        if (m.t === 'attente') { if (!entre) dire('Connecté. Rémi n’a pas encore lancé la partie : patiente un instant.'); return; }
        if (m.t === 'refus') { dire('La partie est complète : quatre joueurs. On réessaie…'); return; }
        if (m.t === 'bienvenue') { moi.nom = nettoyerNom(m.nom); foule.incarner(foule.joueur, moi.nom); moi.zone = zoneConnue(m.zone); pret = true; return; }
        if (m.t === 'etat') { coupe = false; recevoirEtat(m); return; }
        if (!entre) return;
        if (m.t === 'voix') { if (m.qui) voix.participants(m.moi, m.qui); else voix.signal(m.de, m.s); return; }
        if (m.t === 'parole') { entendre(m.texte, m.de); return; }
        if (m.t === 'pos') {
            if (!remi) {
                remi = foule.meneur = foule.ajouterPilote('camarade', m.x, m.z);
                foule.incarner(remi, 'Rémi');
            }
            remi.but = { x: m.x, z: m.z, yaw: m.yaw };
            placer(Array.isArray(m.autres) ? m.autres : []);
            rondes.forEach((r, i) => {
                const c = m.chefs?.[i];
                if (c) { r.ag.ronde = null; r.ag.but = { x: c[0], z: c[1], yaw: c[2] }; }
            });
            // Une assemblée chez Rémi : ici aussi, on les voit arriver
            if (m.reunion) foule.rassembler(Number(m.reunion.x), Number(m.reunion.z));
            else foule.defiler();
            if (m.pause && !enPause) ui.message('Rémi a mis le jeu en pause.');
            enPause = !!m.pause;
        } else if (m.t === 'fiche') { proposition = null; afficher(m); }
        else if (m.t === 'convocation') convoquer(m);
        else if (m.t === 'accord') demanderAccord(m);
        else if (m.t === 'seance') tenir(m);
        else if (m.t === 'annulation') annuler();
        else if (m.t === 'issue') { ui.remplacer(assemblee, conclure(m)); assemblee = null; }
        else if (m.t === 'levee') {
            annuler();
            if (assemblee) ui.remplacer(assemblee, null);
            assemblee = null;
            ui.message('L’assemblée est levée sans décision.');
        } else if (m.t === 'refusee') {
            if (proposition) ui.remplacer(proposition, conclure(m));
            proposition = fenetre = null;
        }
        else if (m.t === 'annonce') ui.message(String(m.texte), m.ton);
        else if (m.t === 'effet') { if (typeof m.effet?.type === 'string') effets.push(m.effet); }
        else if (m.t === 'fin') ui.ouvrir({ genre: 'fin', titre: String(m.titre), texte: String(m.texte), sousTexte: 'Quand Rémi relance une année ou une partie, tu y reviens tout seul.', choix: [{ id: 'ok', label: 'Fermer' }] });
    }

    function recevoirEtat(m) {
        if (!pret) return;
        let p;
        try { p = Partie.restaurer(m.partie); } catch { return; }
        // Nouvelle partie ou nouvelle année chez l’hôte : la ville se remet à neuf
        const celle = `${p.graine}-${p.annee}`;
        if (annee && annee !== celle) {
            try { sessionStorage.setItem(CLE, JSON.stringify({ ...moi, retour: true })); } catch { /* indisponible */ }
            location.reload();
            return;
        }
        annee = celle;
        p.effets = partie().effets;
        // Ce que j’ai lu reste lu chez moi, quoi que Rémi ait ouvert
        const lus = new Set(partie().courriers.filter((c) => c.lu).map((c) => c.id));
        for (const c of p.courriers) c.lu = lus.has(c.id);
        remplacer(p);
        rdv = m.rdv || null;
        etat.manif = m.manif ? { index: 0, etapes: [] } : null;
        if (entre) return;
        entre = true;
        const z = ZONES.find((x) => x.id === moi.zone);
        Object.assign(foule.joueur, { x: z.x, z: z.z, vx: 0, vz: 0 });
        // Le décor retrouve ce qui a déjà été gagné
        for (const t of ['section', 'piquet', 'blocage']) if (p.faits[t]) p.effets.push({ type: t, decor: true });
        entrer();
        ui.ouvrir({
            genre: 'niveau',
            titre: `${moi.nom}, syndiqué·e CGT`,
            texte: `Tu travailles au service ${z.court} chez Korvane. Avec Rémi et les autres camarades, vous jouez la même partie, jusqu’à quatre : ce que l’un·e fait compte pour tout le monde.\n\nTu peux aller parler aux collègues, répondre aux demandes des syndiqué·es et proposer une assemblée (bouton « Actions »), et faire campagne dans les services.\n\nUne assemblée ne se tient que si la majorité est d’accord ; à deux, il faut être d’accord tous les deux.`,
            sousTexte: 'Le syndiqué est auteur, acteur et décideur de son syndicat.',
            choix: [{ id: 'ok', label: 'Aller voir les collègues' }]
        });
    }

    // ---------- Ce que l'on peut faire ----------
    function menu() {
        if (ui.bloque || !entre) return;
        const p = partie();
        const demandes = p.listeActions().filter((a) => a.id.startsWith('d:'));
        const services = p.faits.section ? ZONES : [];
        const sympas = p.listeActions().filter((a) => a.id.startsWith('y:'));
        ui.ouvrir({
            genre: 'action',
            menu: true,
            titre: 'Que fais-tu ?',
            sousTexte: p.faits.section ? '' : 'Les services s’ouvriront avec la section syndicale.',
            tableau: p.faits.section ? { vie: p.vieSyndicale(), services: ZONES.map((z) => ({ court: z.court, n: p.nombreZone(z.id) })), notes: [] } : null,
            choix: demandes.map((a) => ({ id: a.id, label: a.nom, detail: a.detail, urgent: a.urgent, groupe: '📩 Demandes' }))
                .concat(sympas.map((a) => ({ id: a.id, label: a.nom, detail: a.detail, bloque: a.bloque, groupe: '🤝 Sympathisant·es' })))
                .concat(assembleesPossibles(p).map((id) => ({ id: `ag:${id}`, label: titreAssemblee(id), detail: 'La majorité doit être d’accord. Tu l’animes.', groupe: '✋ Assemblée' })))
                .concat(services.map((z) => {
                    const attendre = Math.ceil(p.delais['zone_' + z.id] || 0);
                    return { id: z.id, label: z.nom, groupe: '📣 Services', bloque: attendre ? `Déjà rencontré : à nouveau dans ${attendre} s` : null };
                }))
                .concat({ id: 'non', label: '✕ Fermer', groupe: 'Aussi' }),
            suite: ([id]) => {
                if (id.startsWith('d:')) setTimeout(() => demander('demande', id.slice(2), 'La demande d’un·e syndiqué·e'), 0);
                else if (id.startsWith('ag:')) setTimeout(() => proposer(id.slice(3)), 0);
                else if (id.startsWith('y:')) setTimeout(() => demander('sympa', id.slice(2), 'Un·e sympathisant·e'), 0);
                else viser(id);
                return null;
            }
        });
    }

    function viser(id) {
        const z = ZONES.find((x) => x.id === id);
        if (!z) return;
        visee = id;
        ui.message(`Service visé : ${z.nom}. Suis la flèche.`, 'bien');
    }

    function plan() {
        if (ui.bloque || !entre) return;
        const f = partie().fichePlan();
        f.sousTexte = partie().faits.section ? 'Touche un service pour y aller.' : 'On pourra viser un service avec la section syndicale.';
        f.choix = f.choix.filter((c) => !c.id.startsWith('s-'));
        f.suite = ([id]) => { viser(id); return null; };
        ui.ouvrir(f);
    }

    return {
        menu,
        plan,
        parler(texte) { envoyer({ t: 'parole', texte }); },
        syndicat() { if (!ui.bloque && entre) ui.ouvrir(partie().ficheSyndicat()); },
        effets() { return effets.splice(0); },
        get rendezVous() { return rdv; },
        attend(id) { return rdv === id; },
        get etiquettes() { return remi && !coupe ? [{ ag: remi, nom: 'Rémi' }, ...presents()] : []; },
        contexte(voisin, distance) {
            if (!entre) return null;
            const z = ZONES.find((x) => x.id === visee);
            if (z && distance(z) < 7) return { texte: `🤝 Aller à la rencontre : ${z.court}`, faire: () => { visee = null; demander('service', z.id, z.nom); } };
            if (voisin) return { texte: `💬 Parler à ${voisin.nom}`, faire: () => demander('parler', voisin.id, voisin.nom) };
            return null;
        },
        cible(distance) {
            if (!entre) return null;
            const p = partie();
            if (etat.manif && remi) return { x: remi.x, z: remi.z, nom: 'Le cortège' };
            if (rdv) {
                const ag = foule.nommes.get(rdv), qui = p.personne(rdv);
                if (ag && qui && !qui.rejoint) return { x: ag.x, z: ag.z, nom: `Rendez-vous avec ${qui.nom}` };
            }
            const z = ZONES.find((x) => x.id === visee);
            if (z) return { x: z.x, z: z.z, nom: z.nom };
            let meilleur = null, d = Infinity;
            for (const x of p.accessibles()) {
                if (x.attente > 0) continue;
                const ag = foule.nommes.get(x.id);
                const dd = distance(ag);
                if (dd < d) { d = dd; meilleur = { x: ag.x, z: ag.z, nom: x.nom }; }
            }
            return meilleur;
        }
    };
}
