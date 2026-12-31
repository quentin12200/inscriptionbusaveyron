// Jouer à plusieurs, côté hôte : inviter, recevoir jusqu’à trois camarades, et leur envoyer ce qui se passe.
// La partie reste ici : les autres appareils demandent, celui-ci applique les règles et compte les voix.

import { heberger, codeNeuf, codeValide, glace } from './reseau.js';
import { creerVoix } from './voix.js';
import { Camarade, Scrutin, PLACES, regleDuVote, titreAssemblee, tenirAssemblee, suivreAssemblee } from './duo.js';
import { ZONES } from './donnees.js';

const CLE = 'rapport-de-force-invitation';
const REMI = 'remi';   // sa voix dans un vote ; celle d’un·e camarade, c’est sa fiche de joueur
const PORTEE = 8;      // mètres : on s’entend, avec la marge d’un pas
const $ = (id) => document.getElementById(id);
const de = (nom) => (/^[aeiouyàâéèêëîïôûh]/i.test(nom) ? `d’${nom}` : `de ${nom}`);
const info = (titre, texte) => ({ genre: 'action', titre, texte, choix: [{ id: 'ok', label: 'Continuer' }] });
const conclusion = (f, vote) => ({ genre: 'action', titre: f.titre, texte: f.texte, sousTexte: f.sousTexte, lignes: f.lignes, vote, choix: [{ id: 'ok', label: 'Continuer' }] });
const issue = (f, vote) => (f ? { t: 'issue', titre: f.titre, texte: f.texte, sousTexte: f.sousTexte, lignes: f.lignes, vote } : { t: 'levee' });
const OUI_NON = (oui) => [{ id: 'oui', label: oui }, { id: 'non', label: 'Pas maintenant' }];
const memoire = {
    lire() { try { return sessionStorage.getItem(CLE); } catch { return null; } },
    ecrire(v) { try { if (v) sessionStorage.setItem(CLE, v); else sessionStorage.removeItem(CLE); } catch { /* indisponible */ } }
};

export function creerHote({ ui, foule, etat, partie, pret, chefPres, rondes, entendre }) {
    let code = null, serveur = null, tic = 0, rang = 0;
    const joueurs = new Map(); // un appareil → { liaison, camarade, avatar, accueilli, finEnvoyee }
    let scrutin = null; // le vote en cours
    let seance = null;  // l’assemblée en cours, et qui l’anime (null : Rémi)
    // La voix : la liste des présent·es part d’ici, et les messages entre camarades passent par ici
    const jeton = () => crypto.getRandomValues(new Uint32Array(1))[0];
    const monJeton = jeton();
    let listeVoix = '';
    // Entré·es dans la partie, même pendant que la ville se remet à neuf
    const entres = () => tous().filter((g) => g.liaison && g.accueilli);
    const numero = (g) => g.camarade.place + 1;
    const voix = creerVoix({
        glace,
        signaler: (n, s) => entres().find((g) => numero(g) === n)?.liaison.envoyer({ t: 'voix', de: 0, s })
    });
    function direVoix() {
        const la = entres();
        const qui = [[0, 'Rémi', voix.micro, monJeton], ...la.map((g) => [numero(g), g.camarade.nom, !!g.micro, g.jeton])];
        const signature = JSON.stringify(qui);
        if (signature === listeVoix) return;
        listeVoix = signature;
        for (const g of la) g.liaison.envoyer({ t: 'voix', moi: numero(g), qui });
        voix.participants(0, qui);
    }
    function recevoirVoix(g, m) {
        if (typeof m.micro === 'boolean') { g.micro = m.micro; return; }
        if (m.a === 0) voix.signal(numero(g), m.s);
        else entres().find((x) => x !== g && numero(x) === m.a)?.liaison.envoyer({ t: 'voix', de: numero(g), s: m.s });
    }

    const tous = () => [...joueurs.values()];
    const connectes = () => tous().filter((g) => g.liaison);
    const presents = () => connectes().filter((g) => g.accueilli === partie());
    const joueurDe = (l) => tous().find((g) => g.liaison === l);
    const diffuser = (message, sauf = null) => { for (const g of presents()) if (g !== sauf) g.liaison.envoyer(message); };
    const proche = (a, b) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < PORTEE;

    const lien = () => `${location.origin}${location.pathname}?rejoindre=${code}`;
    const dire = (texte) => { $('i-etat').textContent = texte; };
    function direQui() {
        const noms = presents().map((g) => g.camarade.nom);
        if (!noms.length) { dire('Le lien est prêt. En attente de tes camarades…'); return; }
        const libres = PLACES - noms.length;
        dire(`Avec toi : ${noms.join(', ')}. ${libres ? `Encore ${libres} place${libres > 1 ? 's' : ''} avec le même lien.` : 'La partie est complète.'} Tu peux fermer cette fenêtre.`);
    }

    async function ouvrir() {
        if (serveur) return;
        serveur = 'en cours';
        const demande = code;
        try {
            const s = await heberger(demande, {
                surEtat: (e) => {
                    if (e === 'pret' && !connectes().length) direQui();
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
        if (serveur && serveur !== 'en cours') direQui();
        else dire('Préparation du lien…');
        ui.ouvrirPanneau('invitation');
        ouvrir();
    }

    function arreter() {
        const ouvertes = connectes().map((g) => g.liaison);
        code = null;
        memoire.ecrire(null);
        if (serveur && serveur !== 'en cours') serveur.fermer();
        serveur = null;
        for (const l of ouvertes) l.fermer();
        ui.fermerPanneau();
    }

    function accueillir(g) {
        const p = partie();
        const occupees = new Set(presents().filter((x) => x !== g).map((x) => x.camarade.place));
        const nouveau = g.camarade.arriver(p, occupees, g.camarade.place ?? null);
        g.accueilli = p;
        p.aDeux = true; // certains choix se font ensemble
        g.finEnvoyee = false;
        const z = ZONES.find((x) => x.id === g.camarade.zone);
        if (!g.avatar) {
            g.avatar = foule.ajouterPilote('camarade', z.x, z.z);
            foule.incarner(g.avatar, g.camarade.nom);
        } else g.avatar.but = { x: z.x, z: z.z, yaw: 0 };
        g.liaison.envoyer({ t: 'bienvenue', nom: g.camarade.nom, zone: g.camarade.zone });
        envoyerEtat([g]);
        if (!nouveau) ui.message(`👥 ${g.camarade.nom} est avec vous.`, 'bien');
        direQui();
    }

    function envoyerEtat(a = presents()) {
        if (!a.length) return;
        const donnees = partie().exporter();
        for (const g of a) g.liaison?.envoyer({ t: 'etat', partie: donnees, rdv: g.camarade.rendezVous, manif: !!etat.manif });
    }

    // ---------- Voter : la majorité de celles et ceux qui jouent ----------
    function lancerScrutin(auteur, message, suites) {
        const s = new Scrutin([REMI, ...presents()], auteur || REMI);
        scrutin = { n: ++rang, s, auteur, ...suites };
        diffuser({ ...message, n: scrutin.n, regle: regleDuVote(s.total) }, auteur);
    }

    // La fenêtre de Rémi pour ce vote (attente ou bulletin) laisse la place à la suite
    function montrerHote(v, fiche) {
        const ancienne = v.fenetre;
        v.fenetre = null;
        if (ancienne) ui.remplacer(ancienne, fiche);
        else ui.ouvrir(fiche);
    }

    function depouiller() {
        const v = scrutin, resultat = v?.s.issue;
        if (!resultat) return;
        scrutin = null;
        // Les bulletins et les attentes devenus inutiles se ferment
        for (const g of presents()) if (g !== v.auteur && (resultat === 'non' || !v.s.aVote(g))) g.liaison.envoyer({ t: 'annulation' });
        if (resultat === 'oui') v.adopter();
        else v.rejeter();
    }

    // Qui proposait retire sa proposition, ou s’en va
    function annulerScrutin() {
        const v = scrutin;
        if (!v) return;
        scrutin = null;
        diffuser({ t: 'annulation' }, v.auteur);
        if (v.auteur && v.fenetre) montrerHote(v, v.dessous ?? null);
    }

    // La voix de Rémi, donnée dans la fenêtre du vote
    function monAvis(n, oui) {
        const v = scrutin;
        if (!v || v.n !== n) return;
        v.fenetre = null;
        v.s.voter(REMI, oui);
        depouiller();
    }

    const enAttente = (texte, retrait, retirer) => {
        const noms = presents().map((g) => g.camarade.nom);
        return {
            genre: 'action', titre: noms.length === 1 ? `En attente ${de(noms[0])}` : 'En attente des camarades',
            texte, sousTexte: regleDuVote(noms.length + 1),
            choix: [{ id: 'non', label: retrait }],
            suite: () => {
                if (scrutin) scrutin.fenetre = null;
                annulerScrutin();
                return retirer();
            }
        };
    };

    // ---------- Rémi propose une assemblée ----------
    function convoquer(id, tenir, reporter = () => {}) {
        if (scrutin || seance) return info('Une assemblée se prépare déjà', 'Une à la fois.');
        const titre = titreAssemblee(id);
        const autres = presents().map((g) => g.camarade.nom);
        const attente = enAttente(`Tu proposes : ${titre}.`, 'Annuler', () => { reporter(); return null; });
        lancerScrutin(null, { t: 'convocation', titre, qui: 'Rémi' }, {
            fenetre: attente,
            adopter() {
                const fiche = tenir();
                if (!fiche) {
                    diffuser({ t: 'levee' });
                    montrerHote(this, info(titre, 'Ce n’est plus possible pour le moment.'));
                    return;
                }
                diffuser({ t: 'seance', titre, qui: 'Rémi' });
                // C’est moi qui anime : les autres attendent la conclusion
                seance = { auteur: null };
                montrerHote(this, suivreAssemblee(fiche, (f, vote) => {
                    seance = null;
                    diffuser(issue(f, vote));
                    envoyerEtat();
                }, monChoix));
                envoyerEtat();
            },
            rejeter() {
                reporter();
                montrerHote(this, info(autres.length === 1 ? `${autres[0]} préfère attendre` : 'La majorité préfère attendre',
                    'Pas d’assemblée sans accord. Parlez-en, et relancez plus tard.'));
            },
            abandonner() {
                montrerHote(this, info(autres.length === 1 ? `${autres[0]} n’est plus là` : 'Les camarades ne sont plus là', 'Tu peux relancer quand tu veux.'));
            }
        });
        return attente;
    }

    // J’anime, et ce nom-là se vote
    function monChoix(texte, oui, non) {
        if (!presents().length) return oui();
        const attente = enAttente(`Tu proposes : ${texte}.`, 'Proposer un autre nom', non);
        lancerScrutin(null, { t: 'accord', question: texte, qui: 'Rémi' }, {
            fenetre: attente,
            adopter() { montrerHote(this, oui()); envoyerEtat(); },
            rejeter() { montrerHote(this, non()); },
            abandonner() { montrerHote(this, non()); }
        });
        return attente;
    }

    // ---------- Un·e camarade anime, et propose un nom ----------
    function sonChoix(g, texte, oui, non) {
        const nom = g.camarade.nom;
        // La fenêtre « … anime l’assemblée » laisse passer le vote devant elle
        const dessous = seance && ui.fiche === seance.attente ? seance.attente : null;
        const n = rang + 1;
        const bulletin = {
            genre: 'action', titre: `${nom} propose un nom`, texte: `${texte}.`, sousTexte: regleDuVote(presents().length + 1),
            choix: [{ id: 'oui', label: '✋ D’accord' }, { id: 'non', label: 'Pas d’accord' }],
            suite: ([c]) => {
                monAvis(n, c === 'oui');
                return seance ? dessous : null;
            }
        };
        function conclure(v, choix) {
            if (v.fenetre) montrerHote(v, v.dessous);
            const fiche = g.camarade.sansPerdreSesReperes(g.accueilli, choix);
            envoyerEtat();
            g.liaison?.envoyer(g.camarade.montrer(fiche));
        }
        lancerScrutin(g, { t: 'accord', question: texte, qui: nom }, {
            fenetre: bulletin, dessous,
            adopter() { conclure(this, oui); },
            rejeter() { conclure(this, non); }
        });
        if (dessous) ui.remplacer(dessous, bulletin);
        else ui.ouvrir(bulletin);
        const autres = presents().length;
        return {
            genre: 'action', titre: autres === 1 ? 'En attente de Rémi' : 'En attente des camarades',
            texte: `Tu proposes : ${texte}.`, sousTexte: regleDuVote(autres + 1),
            choix: [{ id: 'revenir', label: 'Proposer un autre nom' }],
            suite: () => { annulerScrutin(); return non(); }
        };
    }

    // ---------- Un·e camarade propose une assemblée ; si elle passe, c’est lui ou elle qui anime ----------
    function proposer(g, id) {
        const nom = g.camarade.nom, titre = titreAssemblee(id);
        if (!titre) return;
        const refuser = (texte) => g.liaison?.envoyer({ t: 'refusee', titre, texte });
        if (scrutin || seance) { refuser('Une assemblée se prépare déjà : une à la fois.'); return; }
        const votants = presents().length + 1;
        const n = rang + 1;
        const bulletin = {
            genre: 'action', titre: `${nom} propose une assemblée`, texte: `${titre}.`, sousTexte: regleDuVote(votants),
            choix: OUI_NON('✋ D’accord, on la tient'),
            suite: ([c]) => { monAvis(n, c === 'oui'); return null; }
        };
        lancerScrutin(g, { t: 'convocation', titre, qui: nom }, {
            fenetre: bulletin,
            rejeter() {
                if (this.fenetre) montrerHote(this, null);
                refuser(`${votants === 2 ? 'Rémi' : 'La majorité'} préfère attendre. Parlez-en, et proposez à nouveau plus tard.`);
            },
            adopter() {
                const assemblee = tenirAssemblee(g.accueilli, id);
                if (!assemblee) {
                    refuser('Ce n’est plus possible pour le moment.');
                    diffuser({ t: 'levee' }, g);
                    montrerHote(this, info(titre, 'Ce n’est plus possible pour le moment.'));
                    return;
                }
                const attente = { genre: 'action', titre: `${nom} anime l’assemblée`, texte: `${titre}.`, choix: [{ id: 'ok', label: 'Continuer à jouer' }] };
                seance = {
                    auteur: g, attente,
                    finir(f, vote) {
                        seance = null;
                        annulerScrutin();
                        foule.defiler();
                        ui.remplacer(attente, f ? conclusion(f, vote) : info('Assemblée levée', 'Aucune décision cette fois.'));
                        diffuser(issue(f, vote), g);
                    }
                };
                diffuser({ t: 'seance', titre, qui: nom }, g);
                montrerHote(this, attente);
                const suivie = suivreAssemblee(assemblee, (f, vote) => seance?.finir(f, vote), (texte, oui, non) => sonChoix(g, texte, oui, non));
                if (seance && g.avatar) foule.rassembler(g.avatar.x, g.avatar.z);
                g.liaison.envoyer(g.camarade.montrer(suivie));
                envoyerEtat();
            }
        });
        ui.ouvrir(bulletin);
    }

    // Une liaison tombe : ce qui attendait cette personne s’arrête, ou se compte sans elle
    function quitter(g) {
        const v = scrutin;
        if (v?.auteur === g) annulerScrutin();
        else if (v) {
            v.s.retirer(g);
            if (v.s.total < 2) { scrutin = null; v.abandonner(); }
            else depouiller();
        }
        if (seance?.auteur === g) {
            const { attente } = seance;
            seance = null;
            foule.defiler();
            ui.remplacer(attente, info('Assemblée interrompue', `${g.camarade.nom} s’est déconnecté·e.`));
            diffuser({ t: 'levee' }, g);
        }
    }

    function parti(l) {
        const g = joueurDe(l);
        if (!g) return;
        const p = g.accueilli;
        g.liaison = null;
        g.accueilli = null;
        quitter(g);
        if (p && !presents().length) p.aDeux = false;
        if (g.avatar) g.avatar.but = { x: 0, z: 600, yaw: 0 };
        g.camarade.montrer(null);
        g.camarade.rendezVous = null;
        ui.message(`${g.camarade.nom} s’est déconnecté·e. Le lien reste valable.`);
        dire(`${g.camarade.nom} s’est déconnecté·e. Le lien reste valable.`);
    }

    function recevoir(l, m) {
        if (m.t === 'bonjour') {
            const cle = String(m.cle ?? '').slice(0, 40);
            let g = joueurs.get(cle);
            // Trois camarades au plus : la même personne peut revenir, pas une de plus
            if (!g?.liaison && connectes().length >= PLACES) {
                l.envoyer({ t: 'refus' });
                setTimeout(() => l.fermer(), 1000);
                return;
            }
            if (!g) {
                g = { liaison: null, camarade: new Camarade(m), avatar: null, accueilli: null };
                joueurs.set(cle, g);
            }
            const ancienne = g.liaison;
            if (ancienne && ancienne !== l) { g.accueilli = null; quitter(g); }
            g.liaison = l;
            g.accueilli = null;
            g.jeton = jeton(); // une liaison neuve : la voix se rebranche
            g.micro = false;
            if (ancienne && ancienne !== l) ancienne.fermer();
            if (pret()) accueillir(g);
            else l.envoyer({ t: 'attente' });
            return;
        }
        const g = joueurDe(l);
        if (!g?.accueilli) return;
        const nom = g.camarade.nom;
        if (m.t === 'voix') { recevoirVoix(g, m); return; }
        if (m.t === 'parole') {
            const texte = String(m.texte ?? '').slice(0, 200);
            if (proche(g.avatar, foule.joueur)) entendre(texte, nom);
            for (const x of presents()) if (x !== g && proche(g.avatar, x.avatar)) x.liaison.envoyer({ t: 'parole', texte, de: nom });
            return;
        }
        if (m.t === 'pos') {
            const [x, z, yaw] = [m.x, m.z, m.yaw].map(Number);
            if (g.avatar && [x, z, yaw].every(Number.isFinite) && Math.abs(x) < 200 && Math.abs(z) < 300) g.avatar.but = { x, z, yaw };
            return;
        }
        if (m.t === 'fermer') {
            g.camarade.montrer(null);
            if (seance?.auteur === g) seance.finir(null); // fenêtre abandonnée en pleine assemblée
            return;
        }
        if (m.t === 'avis') {
            if (scrutin && m.n === scrutin.n && g !== scrutin.auteur) { scrutin.s.voter(g, m.oui === true); depouiller(); }
            return;
        }
        if (m.t === 'proposer') { if (!g.accueilli.fin) proposer(g, String(m.id ?? '')); return; }
        if (m.t === 'retirer') { if (scrutin?.auteur === g) annulerScrutin(); return; }
        const p = g.accueilli;
        let reponse = null;
        if (p.fin) reponse = g.camarade.montrer(p.info('La négociation est finie', 'Attends que la partie reprenne.'));
        else if (m.t === 'choisir') reponse = g.camarade.choisir(p, m.n, m.ids);
        else reponse = g.camarade.demander(p, m, { chefPres: (x) => chefPres(foule.nommes.get(x.id)) });
        if (reponse) {
            envoyerEtat();
            l.envoyer(reponse);
        }
    }

    // Positions dix fois par seconde, l'état de la partie une fois par seconde
    setInterval(() => {
        tic++;
        for (const g of connectes()) {
            if (g.accueilli !== partie()) {
                if (pret()) accueillir(g);
                else if (tic % 20 === 0) g.liaison.envoyer({ t: 'attente' });
            }
        }
        direVoix();
        const la = presents();
        if (!la.length) return;
        const { x, z, yaw } = foule.joueur;
        const reunion = foule.mode === 'rassemblement' ? foule.centre : null;
        const chefs = rondes.map((r) => [r.ag.x, r.ag.z, r.ag.yaw]);
        for (const g of la) {
            // Les autres camarades : leur numéro, leur prénom, leur place
            const autres = la.filter((o) => o !== g && o.avatar).map((o) => [o.camarade.place + 1, o.camarade.nom, o.avatar.x, o.avatar.z, o.avatar.yaw]);
            g.liaison.envoyer({ t: 'pos', x, z, yaw, autres, pause: etat.pause, reunion, chefs });
        }
        if (tic % 10 === 0) envoyerEtat(la);
        const f = partie().fin;
        if (f) for (const g of la) if (!g.finEnvoyee) {
            g.finEnvoyee = true;
            g.liaison.envoyer({ t: 'fin', titre: f.titre, texte: f.texte });
        }
    }, 100);

    $('i-copier').addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(lien()); dire('Lien copié : envoie-le à tes camarades.'); }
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
        // Quelqu'un joue avec moi en ce moment : les assemblées se décident ensemble
        get actif() { return presents().length > 0; },
        // Un vote ou une assemblée est en cours
        get occupe() { return !!(scrutin || seance); },
        relayer(m) { diffuser(m); },
        parler(texte) { for (const g of presents()) if (proche(g.avatar, foule.joueur)) g.liaison.envoyer({ t: 'parole', texte, de: 'Rémi' }); },
        attend(id) { return connectes().some((g) => g.camarade.rendezVous === id); },
        get etiquettes() { return presents().filter((g) => g.avatar).map((g) => ({ ag: g.avatar, nom: g.camarade.nom })); }
    };
}
