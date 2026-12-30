// Les règles de l’union locale. Aucun accès à l’écran : ce module se teste seul.
// La partie tient dans un journal des décisions : la rejouer redonne le même état.

import { SYNDICATS, ENTREPRISES, DEMANDES, SEMAINES, CAMARADES } from './ul-donnees.js';
import { situation, dialogueSituation, bilanSituation } from './situations.js';

const DEBOUT = 2;
const AIDES_MAX = 3;
const RAPPORT_DEPART = 32;

export class Union {
    constructor() {
        this.syndicats = SYNDICATS.map((s) => ({ ...s, depart: s.autonomie }));
        this.entreprises = ENTREPRISES.map((e) => ({ ...e, niveau: 0 }));
        this.semaine = 1;
        this.fini = false;
        this.choix = {}; // demande → option retenue
        this.journal = [];
        this.points = 0; // ce que les actions ont changé au rapport de force
        this.aide = 0; // camarades venus s’ajouter
        this.depenses = 0;
        this.isoles = 0; // cartes prises hors d’un syndicat
        this.disponibles = CAMARADES; // fixé pour la semaine : un renfort arrive la suivante
        this.rapportDebut = RAPPORT_DEPART;
        this.annonces = new Set();
    }

    syndicat(id) { return this.syndicats.find((s) => s.id === id); }

    get adherents() { return this.syndicats.reduce((n, s) => n + s.adherents, this.isoles); }
    get debout() { return this.syndicats.filter((s) => s.autonomie >= DEBOUT).length; }
    get implantations() { return this.entreprises.filter((e) => e.niveau >= 2).length; }
    // Les syndicats qu’on a aidés à tenir debout viennent à leur tour aider les autres
    get renforts() { return this.syndicats.filter((s) => s.depart < DEBOUT && s.autonomie >= DEBOUT).length; }
    get libres() { return this.disponibles - this.depenses; }

    get rapport() {
        const departAdherents = SYNDICATS.reduce((n, s) => n + s.adherents, 0);
        const departDebout = SYNDICATS.filter((s) => s.autonomie >= DEBOUT).length;
        const r = RAPPORT_DEPART + (this.adherents - departAdherents) / 4 + 3 * (this.debout - departDebout) + 6 * this.implantations + this.points;
        return Math.max(0, Math.min(100, Math.round(r)));
    }

    // Les demandes de la semaine en cours
    demandes() {
        if (this.fini) return [];
        return DEMANDES.filter((d) => d.semaine === this.semaine && (!d.si || d.si(this.choix)))
            .map((d) => ({ id: d.id, qui: d.qui, de: d.de, titre: d.titre, permanence: !!d.permanence, faite: this.choix[d.id] || null }));
    }

    enAttente() { return this.demandes().filter((d) => !d.faite); }

    decider(id, option) {
        const d = DEMANDES.find((x) => x.id === id);
        if (this.fini || !d || this.choix[id] || !this.demandes().some((x) => x.id === id)) return false;
        const c = d.choix.find((x) => x.id === option);
        if (!c || c.cout > this.libres) return false;
        this.depenses += c.cout;
        this.choix[id] = option;
        this.appliquer(d, c);
        this.journal.push([id, option]);
        return true;
    }

    appliquer(d, e) {
        const s = d.syndicat && this.syndicat(d.syndicat);
        if (s) {
            s.adherents = Math.max(0, s.adherents + (e.adherents || 0));
            s.autonomie = Math.min(3, s.autonomie + (e.autonomie || 0));
        } else this.isoles += e.adherents || 0;
        for (const [id, niveau] of Object.entries(e.implanter || {})) this.entreprises.find((x) => x.id === id).niveau = niveau;
        this.points += e.rapport || 0;
        this.aide += e.aide || 0;
    }

    // La fiche d’une demande, avec ce qu’on peut encore y mettre
    fiche(id) {
        const d = DEMANDES.find((x) => x.id === id);
        if (d.situation) return this.ficheSituation(d);
        const libres = this.libres;
        return {
            genre: 'demande',
            titre: d.titre,
            texte: d.texte,
            sousTexte: `${d.qui} · ${d.de}\nCamarades encore libres cette semaine : ${libres} sur ${this.disponibles}.`,
            choix: d.choix.map((c) => ({
                id: c.id,
                label: `${c.label} (${c.cout} camarade${c.cout > 1 ? 's' : ''})`,
                detail: c.detail,
                bloque: c.cout > libres ? 'Plus assez de camarades libres cette semaine.' : undefined
            })).concat({ id: 'attendre', label: 'Voir d’abord les autres demandes' }),
            suite: ([choisi]) => { if (choisi !== 'attendre') this.decider(id, choisi); return null; }
        };
    }

    // Une situation à la permanence : trois temps, et le résultat s’écrit comme une autre décision
    ficheSituation(d) {
        const s = situation(d.id);
        // Sans hasard, pour rejouer à l’identique : les réponses tournent d’un temps à l’autre
        let tour = d.semaine + s.qui.length;
        return dialogueSituation(s, {
            ordre: (liste) => { const k = tour++ % liste.length; return [...liste.slice(k), ...liste.slice(0, k)]; },
            conclure: (bons, manques) => {
                const resultat = bons === 3 ? 'bien' : bons === 2 ? 'moyen' : 'mal';
                if (!this.decider(d.id, resultat)) return { genre: 'dialogue', titre: 'Déjà fait', texte: '', choix: [{ id: 'ok', label: 'Continuer' }] };
                const titre = bons === 3 ? `${s.qui} n’est plus seul·e` : bons === 2 ? 'Un premier pas' : 'Une occasion manquée';
                return bilanSituation(s, titre, d.choix.find((c) => c.id === resultat).suite, manques);
            }
        });
    }

    // Fin de semaine : ce qui est resté sans réponse, et ce que les choix ont donné
    clore() {
        if (this.fini) return null;
        const avant = this.rapportDebut;
        const lignes = [];
        for (const d of this.demandes()) {
            const demande = DEMANDES.find((x) => x.id === d.id);
            if (d.faite) lignes.push({ nom: d.qui, texte: demande.choix.find((c) => c.id === d.faite).suite });
            else {
                this.appliquer(demande, demande.report);
                lignes.push({ nom: d.qui, texte: demande.report.suite });
            }
        }
        const nouveaux = this.syndicats.filter((s) => s.depart < DEBOUT && s.autonomie >= DEBOUT && !this.annonces.has(s.id));
        for (const s of nouveaux) {
            this.annonces.add(s.id);
            lignes.push({ nom: s.nom, texte: 'Le syndicat tient debout, et propose un·e camarade pour aider les autres.' });
        }
        const semaine = this.semaine;
        this.journal.push(['clore']);
        this.depenses = 0;
        this.rapportDebut = this.rapport;
        if (semaine >= SEMAINES) this.fini = true;
        else {
            this.semaine++;
            this.disponibles = CAMARADES + Math.min(AIDES_MAX, this.renforts + this.aide);
        }
        return {
            genre: 'bilan',
            titre: `Semaine ${semaine} : ce qui s’est passé`,
            texte: '',
            lignes,
            sousTexte: `Rapport de force sur la ville : ${avant} % → ${this.rapport} %.`
        };
    }

    // L’état du territoire, pour le plan au mur
    territoire() {
        const etat = (s) => (s.autonomie >= DEBOUT ? 'tient debout' : s.autonomie === 1 ? 'a encore besoin d’aide' : 'fragile');
        return {
            genre: 'plan',
            titre: 'Valmerande : la CGT sur le territoire',
            texte: `Environ 10 000 habitants. ${this.syndicats.length} syndicats CGT, ${this.adherents} syndiqué·es. La CGT est la première organisation de la ville, mais elle n’est pas partout.`,
            lignes: this.syndicats.map((s) => ({ nom: s.nom, texte: `${s.adherents} syndiqué·es · ${etat(s)}` }))
                .concat(this.entreprises.map((e) => ({ nom: e.nom, texte: ['pas de CGT', 'des premiers contacts', 'la CGT y est'][e.niveau] }))),
            choix: [{ id: 'ok', label: 'Revenir au local' }]
        };
    }

    congres() {
        // Ce qui compte au congrès : les syndicats qui tiennent seuls et les bases nouvelles
        const gagne = this.renforts + this.implantations;
        const titre = gagne >= 5 ? 'Une union locale plus forte'
            : gagne >= 2 ? 'Une année tenue'
                : 'Une union locale essoufflée';
        const texte = {
            'Une union locale plus forte': 'Au congrès, les délégué·es arrivent nombreux et nombreuses. Des syndicats qui appelaient à l’aide proposent des candidat·es pour la commission exécutive.',
            'Une année tenue': 'Au congrès, le bilan est discuté franchement. Quelques syndicats ont grandi ; d’autres attendent encore beaucoup de l’union locale.',
            'Une union locale essoufflée': 'Au congrès, la salle est clairsemée. L’année s’est passée à courir après l’urgence, et plusieurs syndicats attendent toujours qu’on vienne.'
        }[titre];
        return {
            genre: 'congres',
            titre: `Le congrès : ${titre.toLowerCase()}`,
            texte,
            lignes: [
                { nom: 'Syndiqué·es', texte: `${SYNDICATS.reduce((n, s) => n + s.adherents, 0)} → ${this.adherents}` },
                { nom: 'Syndicats debout', texte: `${SYNDICATS.filter((s) => s.autonomie >= DEBOUT).length} → ${this.debout} sur ${this.syndicats.length}` },
                { nom: 'Nouvelles bases', texte: `${this.implantations} sur ${this.entreprises.length} entreprises sans CGT au départ` },
                { nom: 'Rapport de force', texte: `${RAPPORT_DEPART} % → ${this.rapport} %` }
            ]
        };
    }

    exporter() { return { journal: this.journal.map((e) => [...e]) }; }

    static restaurer(donnees) {
        const u = new Union();
        for (const [id, option] of donnees.journal) {
            const ok = id === 'clore' ? !!u.clore() : u.decider(id, option);
            if (!ok) throw new Error('sauvegarde illisible');
        }
        return u;
    }
}
