// Les conversations en scène : chacune écrite pour une personne, avec son caractère (scenes-textes.js).
// On répond à ce qu'elle dit, ou on relève un mot qui compte, le temps d'une pause.
// Rien n'indique la bonne réponse : la méthode (écouter, renseigner, proposer) se découvre.

import { FREINS, RELANCES, AUSSI, tropProches } from './donnees.js';
import { COLLEGUES } from './collegues.js';
import { MUR_ANNONCE, APPROCHES } from './suivi.js';
import { SCENES } from './scenes-textes.js';

export { SCENES };

const MOTS = /\{(\w+)\|([^}]*)\}/g;
export const sansMarques = (t) => t.replace(MOTS, '$2');
// Les arguments écrits avec leurs guillemets les perdent : la scène les remet
const nu = (t) => t.replace(/^«\s*|\s*»$/g, '');
const HUMEURS = [['fermé', 'fermée'], ['sur la réserve', 'sur la réserve'], ['attentif', 'attentive'], ['ouvert', 'ouverte']];
const rang = (ouverture) => Math.max(0, Math.min(3, ouverture));

// La mécanique des scènes, ajoutée à la partie
export const SCENE = {
    // La fenêtre d'un temps de la conversation
    ficheScene(etat, choix) {
        const { p, s } = etat;
        // Un mot ne se relève que s’il vient d’être dit
        const offerts = choix.filter((c) => !c.mot || etat.ligne.includes(`{${c.mot}|`));
        const mots = {}, notes = {};
        for (const c of offerts) {
            if (c.mot) mots[c.mot] = c.id;
            notes[c.id] = c.o ?? 0;
        }
        const melanges = this.melanger(offerts.filter((c) => c.id !== 'partir'));
        const partir = offerts.find((c) => c.id === 'partir');
        return {
            genre: 'dialogue',
            titre: `${p.nom} — ${p.role}`,
            texte: sansMarques(etat.ligne),
            sousTexte: etat.dit ? `Rémi : « ${etat.dit} »` : '',
            scene: { ...this.decorScene(etat), mots, notes },
            choix: [...melanges, ...(partir ? [partir] : [])].map((c) => ({ id: c.id, label: c.dis.startsWith('(') || c.dis.startsWith('…') ? c.dis : `« ${c.dis} »`, mot: c.mot }))
        };
    },

    decorScene({ p, s, ligne, fil, pause, ouverture, carte }) {
        return {
            qui: p.id, nom: p.nom, lieu: s.lieu, caractere: s.caractere,
            humeur: rang(ouverture), elle: !!s.elle, dispose: HUMEURS[rang(ouverture)][s.elle ? 1 : 0],
            // Au moment de la carte et à la fin, on ne compte plus le temps
            pause: carte || !ligne ? null : pause, pauseMax: s.pause, ligne, fil: fil.slice(ligne ? -1 : -3)
        };
    },

    // La première rencontre, ou le retour après un « pas maintenant »
    scene(p) {
        const s = SCENES[p.id];
        const etat = {
            p, s, ligne: p.vu ? s.retour[p.vu] : s.ouvre, fil: [], dit: '',
            pause: s.pause, ouverture: p.vu === 'mal' ? 0 : 1,
            // Ce qu’on a déjà entendu n’est pas à redemander
            noeud: p.ecoute ? s.ensuite : 'debut',
            faits: new Set(), ouvert: [], ferme: [], echanges: 0, passe: false
        };
        return this.tempsScene(etat);
    },

    tempsScene(etat) {
        const { s } = etat;
        const liste = s.noeuds[etat.noeud].filter((c) => !etat.faits.has(c.id) || c.id === 'proposer');
        const fiche = this.ficheScene(etat, liste);
        fiche.suite = ([id]) => this.jouerReplique(etat, liste.find((c) => c.id === id));
        return fiche;
    },

    noter(etat, c) {
        if (c.note) (c.o < 0 || (!c.o && !c.marque) ? etat.ferme : etat.ouvert).push(c.note);
        // Une réponse qui ferme laisse une trace au-delà de la conversation
        if (c.o < 0) this.maladresse(etat.p, c.note || 'Une réponse qui ferme la porte.');
        etat.ouverture = rang(etat.ouverture + (c.o || 0));
    },

    jouerReplique(etat, c) {
        const { p, s } = etat;
        if (!c || c.id === 'partir') { p.vu ||= etat.ferme.length ? 'mal' : 'bien'; return null; }
        etat.fil.push({ moi: false, t: sansMarques(etat.ligne) });
        etat.dit = c.dis;
        if (c.id === 'proposer') return this.conclureScene(etat);

        etat.faits.add(c.id);
        etat.echanges++;
        etat.pause--;
        this.noter(etat, c);
        // Les mêmes effets qu'avant : ce qu'on a écouté compte pour le tract et le cahier
        const approche = { ecoute: 'ecouter', explique: 'expliquer', aide: 'aider' }[c.marque];
        if (approche && !p[c.marque]) this.aborder(p.id, approche);
        etat.fil.push({ moi: true, t: c.dis });
        etat.ligne = c.rep;
        etat.noeud = c.vers;

        // Le chef passe : on ne parle pas de tout devant lui
        const passage = s.chef && this.sousSurveillance ? s.chef : s.tiers;
        if (passage && !etat.passe && etat.echanges === 1) return this.interruption(etat, passage);
        return etat.pause > 0 ? this.tempsScene(etat) : this.finDePause(etat);
    },

    interruption(etat, passage) {
        etat.passe = true;
        const suite = etat.ligne, choix = passage.choix;
        const fiche = this.ficheScene({ ...etat, ligne: passage.dit }, choix);
        fiche.suite = ([id]) => {
            const c = choix.find((x) => x.id === id);
            if (!c) return null;
            this.noter(etat, c);
            etat.fil.push({ moi: false, t: passage.dit }, { moi: true, t: c.dis });
            etat.dit = c.dis;
            etat.ligne = c.o < 0 ? `« … » ${etat.s.elle ? 'Elle' : 'Il'} se tait un moment, puis reprend, plus bas. ${suite}` : suite;
            return etat.pause > 0 ? this.tempsScene(etat) : this.finDePause(etat);
        };
        return fiche;
    },

    // La pause est finie : proposer maintenant, ou revenir
    finDePause(etat) {
        const { s } = etat;
        const annonce = etat.p.niveau < 4 ? [{ id: 'annoncer', dis: 'La prochaine fois, je te parle de l’adhésion.' }] : [];
        const choix = [{ id: 'proposer', dis: s.sonnerie.proposer }, ...annonce, { id: 'partir', dis: s.sonnerie.partir }];
        const derniere = sansMarques(etat.ligne);
        const fiche = this.ficheScene({ ...etat, ligne: s.sonnerie.dit, fil: [...etat.fil, { moi: false, t: derniere }] }, choix);
        fiche.suite = ([id]) => {
            if (id !== 'proposer') {
                etat.p.vu ||= etat.ferme.length ? 'mal' : 'bien';
                if (id !== 'annoncer') return null;
                etat.p.annonce = true;
                this.murir(etat.p, MUR_ANNONCE);
                return this.info(etat.p.nom, '« D’accord. On en reparle. »', 'Laisse-lui le temps d’y penser : un point différent t’indiquera quand repasser.');
            }
            etat.fil.push({ moi: false, t: derniere });
            etat.ligne = s.sonnerie.dit;
            etat.dit = s.sonnerie.proposer;
            etat.fil.push({ moi: false, t: s.sonnerie.dit });
            return this.conclureScene(etat);
        };
        return fiche;
    },

    bilanScene(etat) {
        const lignes = [];
        if (etat.ouvert.length) lignes.push({ nom: 'Ce qui a ouvert', texte: [...new Set(etat.ouvert)].join(' ') });
        if (etat.ferme.length) {
            lignes.push({ nom: 'Ce qui a fermé', texte: [...new Set(etat.ferme)].join(' ') });
            lignes.push({ nom: 'La démarche', texte: APPROCHES.ecouter.conseil });
        }
        return lignes;
    },

    // Un tract qui tourne fait tomber une hésitation, et rouvre la porte chez qui attendait
    apresTract() {
        const moins = [], revoir = [];
        for (const p of this.personnes) {
            if (p.niveau >= 4 || p.niveau > this.niveau || p.adherent) continue;
            if (p.autres?.length) {
                p.autres.pop();
                moins.push(p.nom);
            }
            if (p.aRevoir) {
                p.aRevoir = false;
                p.gaffes = 0;
                this.murir(p, MUR_ANNONCE);
            }
            if (p.rejoint && p.revoir === 'attente') {
                p.revoir = 'pret';
                revoir.push(p.nom);
            }
        }
        const liste = (noms) => (noms.length > 3 ? `${noms.slice(0, 3).join(', ')} et d’autres` : noms.join(', '));
        if (moins.length) this.annoncer(`📄 Le tract a tourné : une hésitation de moins chez ${liste(moins)}.`, 'bien');
        if (revoir.length) this.annoncer(`📄 Tu peux repasser voir ${liste(revoir)} pour la carte.`, 'bien');
    },

    habillerFin(fiche, etat) {
        // La fin se raconte sous le fil : plus de bulle à laquelle répondre
        const dernier = etat.fil[etat.fil.length - 1];
        const fil = dernier?.moi && dernier.t === etat.dit ? etat.fil : [...etat.fil, { moi: true, t: etat.dit }];
        fiche.scene = { ...this.decorScene({ ...etat, ligne: null, fil }), mots: {}, notes: {} };
        fiche.lignes = this.bilanScene(etat);
        return fiche;
    },

    // Proposer : la façon dont la conversation s'est passée pèse sur la réponse
    conclureScene(etat) {
        const { p } = etat;
        const prepare = p.ecoute || p.explique || p.aide;
        if (!prepare) etat.ferme.push('Proposer avant d’avoir écouté : c’est trop tôt.');
        const bonus = Math.max(-0.3, Math.min(0.3, 0.15 * (etat.ouverture - 2)));
        const fiche = this.aborder(p.id, 'proposer', bonus);
        p.vu = p.rejoint ? p.vu : (etat.ferme.length ? 'mal' : 'bien');
        if (p.rejoint && p.niveau < 4) {
            etat.ouverture = 3;
            fiche.suite = ([c]) => c === 'carte' ? this.sceneCarte(p, etat) : null;
        }
        return this.habillerFin(fiche, etat);
    },

    // ---------- La carte : entendre ce qui retient ----------
    sceneCarte(p, avant = null, mur = false) {
        if (p.adherent) return this.dejaFait(p);
        const s = SCENES[p.id];
        // On revient après un tract : ce qui a été levé la dernière fois reste acquis
        const retour = p.revoir === 'pret';
        p.revoir = 'attente';
        p.autres ||= [];
        const etat = {
            p, s, ligne: mur ? `« J’y ai repensé. Mais… » ${p.hesite}` : (retour ? `« J’ai lu le tract. Mais… » ${p.hesite}` : p.hesite), fil: [], mur,
            dit: mur || retour ? 'Tu as eu le temps d’y repenser ?' : 'Et si tu prenais ta carte à la CGT ? Plus on est de syndiqués, plus on pèse.',
            pause: 0, carte: true, ouverture: 2, ouvert: avant ? [...avant.ouvert] : [], ferme: avant ? [...avant.ferme] : [], erreurs: 0, leves: 0, faits: new Set(),
            devine: this.tirer(Object.keys(FREINS))
        };
        etat.fil.push({ moi: true, t: etat.dit });
        if (!p.leve) return this.tempsHesitation(etat);
        return p.autres.length ? this.tempsAutre(etat) : this.tempsDecision(etat);
    },

    // Ce qui retient, et les réponses possibles : écrites pour la personne quand son frein est celui
    // de son histoire, sinon tirées des arguments de tous les freins
    pistes(p) {
        const s = SCENES[p.id];
        if (p.frein === COLLEGUES[p.id].frein) return s.carte;
        const autres = this.melanger(Object.keys(FREINS).filter((id) => id !== p.frein && !p.autres?.includes(id) && !tropProches(p.frein, id))).slice(0, 2);
        return {
            indice: p.indice,
            justes: [{ id: 'juste', dis: nu(FREINS[p.frein].argument) }],
            fausses: autres.map((id, i) => ({ id: `faux${i + 1}`, dis: nu(FREINS[id].argument) }))
        };
    },

    tempsHesitation(etat) {
        const { p } = etat;
        const juste = etat.devine === p.frein;
        const choix = [
            { id: 'demander', dis: 'Qu’est-ce qui te fait hésiter ?', o: 1, note: 'Demander avant de répondre.' },
            { id: 'plaider', dis: 'Fais-moi confiance, tu as tout à y gagner.', o: -1, note: 'Répondre sans avoir compris ne lève aucun frein.' },
            { id: 'deviner', dis: nu(FREINS[etat.devine].devine), o: juste ? 0 : -1, note: juste ? '' : 'Deviner à sa place ferme la porte.' }
        ].filter((c) => !etat.faits.has(c.id));
        const fiche = this.ficheScene(etat, choix);
        fiche.suite = ([id]) => {
            const c = choix.find((x) => x.id === id);
            if (!c) return null;
            etat.faits.add(id);
            if (id === 'plaider') this.changer({ confiance: -2 });
            this.noter(etat, c);
            etat.fil.push({ moi: false, t: sansMarques(etat.ligne) }, { moi: true, t: c.dis });
            etat.dit = c.dis;
            if (id === 'demander' || (id === 'deviner' && juste)) {
                etat.pistes = this.pistes(p);
                etat.ligne = etat.pistes.indice;
                return this.tempsFrein(etat);
            }
            etat.ligne = id === 'plaider' ? '« Tu ne m’as même pas demandé ce qui me gêne. »' : '« Non… ce n’est pas ça. »';
            if (++etat.erreurs >= 2) return this.resterLa(etat);
            return this.tempsHesitation(etat);
        };
        return fiche;
    },

    tempsFrein(etat) {
        const { pistes } = etat;
        let fausses = pistes.fausses.filter((c) => !etat.faits.has(c.id));
        // Qui s’est formé à la syndicalisation écarte parfois une fausse piste
        if (!etat.ecartee && this.suivies.includes('renforcer') && this.rng() < this.maitriseEnDirect('renforcer')) etat.ecartee = fausses[fausses.length - 1]?.id;
        fausses = fausses.filter((c) => c.id !== etat.ecartee);
        const choix = [...pistes.justes.map((c) => ({ ...c, o: 1, juste: true })), ...fausses.map((c) => ({ ...c, o: -1, note: 'Une réponse toute faite, à côté de son frein.' }))];
        const fiche = this.ficheScene(etat, choix);
        fiche.suite = ([id]) => {
            const c = choix.find((x) => x.id === id);
            if (!c) return null;
            this.noter(etat, c);
            etat.fil.push({ moi: false, t: sansMarques(etat.ligne) }, { moi: true, t: c.dis });
            etat.dit = c.dis;
            if (c.juste) return this.tempsRelance(etat);
            etat.faits.add(id);
            etat.ligne = `« Non, ce n’est pas ça. » ${pistes.indice}`;
            if (++etat.erreurs >= 2) return this.resterLa(etat);
            return this.tempsFrein(etat);
        };
        return fiche;
    },

    // Le frein est entendu : reste la question qui vient derrière
    tempsRelance(etat) {
        const ecrite = etat.pistes.relance;
        const [question, ...reponses] = RELANCES[etat.p.frein];
        etat.ligne = ecrite ? ecrite.dit : `« ${question} »`;
        const choix = (ecrite ? ecrite.choix : reponses.map((dis, i) => ({ id: ['juste', 'faux1', 'faux2'][i], dis })))
            .map((c) => ({ ...c, o: c.id === 'juste' ? 1 : -1, note: c.id === 'juste' ? 'La réponse à la question d’après compte autant.' : 'À la dernière question, une réponse toute faite.' }));
        const fiche = this.ficheScene(etat, choix);
        fiche.suite = ([id]) => {
            const c = choix.find((x) => x.id === id);
            if (!c) return null;
            this.noter(etat, c);
            etat.fil.push({ moi: false, t: sansMarques(etat.ligne) }, { moi: true, t: c.dis });
            etat.dit = c.dis;
            if (c.id === 'juste') {
                etat.p.leve = true;
                etat.leves++;
            } else etat.erreurs += 2;
            if (etat.erreurs >= 2 && etat.p.autres.length) return this.resterLa(etat);
            return etat.p.autres.length ? this.tempsAutre(etat) : this.conclureCarte(etat);
        };
        return fiche;
    },

    // Un frein peut en cacher un autre : on le lève aussi, ou on repassera
    tempsAutre(etat, raté = false) {
        const { p } = etat, id = p.autres[0];
        if (etat.autre !== id) {
            etat.autre = id;
            etat.aveu = AUSSI[id] || `« Et puis il y a autre chose : ${nu(this.tirer(FREINS[id].indice))} »`;
            etat.faux = this.melanger(Object.keys(FREINS).filter((x) => x !== p.frein && !p.autres.includes(x) && !tropProches(id, x)))
                .slice(0, 2).map((x, i) => ({ id: `autre${i + 1}`, dis: nu(FREINS[x].argument), o: -1, note: 'Une réponse toute faite, à côté de son frein.' }));
        }
        etat.ligne = raté ? `« Non, ce n’est pas ça. » ${etat.aveu}` : etat.aveu;
        const choix = [
            { id: 'juste', dis: nu(FREINS[id].argument), o: 1, note: 'Un frein peut en cacher un autre : chacun se lève à son tour.' },
            ...etat.faux,
            { id: 'partir', dis: 'Je repasse quand les tracts auront tourné.' }
        ];
        const fiche = this.ficheScene(etat, choix);
        fiche.suite = ([choisi]) => {
            const c = choix.find((x) => x.id === choisi);
            if (!c) return null;
            etat.fil.push({ moi: false, t: sansMarques(etat.ligne) }, { moi: true, t: c.dis });
            etat.dit = c.dis;
            if (c.id === 'partir') return this.onRepassera(etat);
            this.noter(etat, c);
            if (c.id === 'juste') {
                p.autres.shift();
                etat.leves++;
                return p.autres.length ? this.tempsAutre(etat) : this.conclureCarte(etat);
            }
            etat.faux = etat.faux.filter((x) => x.id !== c.id);
            if (++etat.erreurs >= 2) return this.resterLa(etat, id);
            return this.tempsAutre(etat, true);
        };
        return fiche;
    },

    // Plus rien à lever : il ne reste qu’à redemander
    tempsDecision(etat) {
        etat.ligne = etat.mur ? '« J’y ai repensé. Redemande-moi. »' : '« J’ai lu le tract. Redemande-moi. »';
        const choix = [
            { id: 'carte', dis: 'Alors, tu prends ta carte à la CGT ?', o: 1, note: 'Revenir, et redemander simplement.' },
            { id: 'partir', dis: 'Prends ton temps.' }
        ];
        const fiche = this.ficheScene(etat, choix);
        fiche.suite = ([id]) => {
            const c = choix.find((x) => x.id === id);
            if (!c) return null;
            etat.fil.push({ moi: false, t: etat.ligne }, { moi: true, t: c.dis });
            etat.dit = c.dis;
            if (id !== 'carte') return this.onRepassera(etat);
            this.noter(etat, c);
            return this.conclureCarte(etat);
        };
        return fiche;
    },

    onRepassera(etat) {
        const fiche = this.info('On en reparlera', `${etat.p.nom} : « D’accord. Laisse-moi le temps. »`,
            'Ce qui est levé reste acquis. Après un tract, tu pourras repasser, avec peut-être une hésitation de moins.');
        return this.habillerFin(fiche, etat);
    },

    conclureCarte(etat) {
        const { p } = etat;
        // Tout lever d’un coup convainc moins que revenir après un tract
        const fiche = this.conclureAdhesion(p, 0.97 - 0.22 * etat.erreurs - 0.12 * Math.max(0, etat.leves - 1), FREINS[p.frein].nom);
        if (p.adherent) delete p.revoir;
        etat.ouverture = p.adherent ? 3 : 1;
        return this.habillerFin(fiche, etat);
    },

    resterLa(etat, frein = etat.p.frein) {
        const fiche = this.pasEncore('Pas encore', '« Non, vraiment. Une autre fois. »', `Son frein, c’était ${FREINS[frein].nom}. Après un tract, tu pourras repasser.`);
        etat.ouverture = 0;
        return this.habillerFin(fiche, etat);
    }
};
