// Interface : jauges, objectifs, fenêtres de dialogue et de vote, réglages.

import { dessinerScene } from './portraits.js';
import { ORGANISATION, REPERES, PRINCIPES, EFFECTIF } from './donnees.js';
import { reglages, memoriser } from './reglages.js';

const $ = (id) => document.getElementById(id);

// Une image par action, pour le menu
const ICONES = {
    promesses: '🤞', tract: '📄', syndiquer: '🗣️', informer: '📱', relais: '🧭', collecte: '💰',
    section: '🚩', syndicat: '🏛️', avs: '🗂️', assemblee: '🙋', formation: '🎓', parcours: '📚', ag: '📢', rival: '⚠️', bloc: '✊',
    cahier: '📋', elections: '🗳️', tournee: '🦺', heures: '⏱️', rp: '🧑‍🤝‍🧑', suivi: '🔎',
    debrayage: '⏸️', piquet: '🔥', reconductible: '🔁', blocage: '🚚', nego: '⚖️',
    ul: '🏠', ud: '🏢', inter: '🤝', manif: '📯', ulreunion: '🪑', compte: '📨',
    gardiennage: '🛡️', maintenance: '🔧', nettoyage: '🧹', bureaux: '🖥️', nuit: '🌙', montage: '⚙️', logistique: '📦'
};
function icone(id) {
    if (id.startsWith('d:')) return '📩';
    if (id.startsWith('ag:s:')) return '🚩';
    return ICONES[id.replace(/^ag:/, '')] || '•';
}

function el(balise, classe, texte) {
    const e = document.createElement(balise);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    return e;
}

const GENRES = { histoire: 'L’histoire de Rémi', dialogue: 'Conversation', patron: 'La direction réagit', bien: 'Bonne nouvelle', niveau: 'Nouvelle étape', plan: 'Le terrain', nego: 'La table', fin: 'Fin de partie', action: 'Ensemble', demande: 'Une demande', bilan: 'La semaine', congres: 'Le congrès de l’union locale', courrier: 'Messagerie' };

// Le plan dessiné : rouge pointillé là où personne n’a sa carte, plus soutenu quand la section grandit
function dessinerPlan(zones, choisir) {
    const creer = (nom, attributs, texte) => {
        const e = document.createElementNS('http://www.w3.org/2000/svg', nom);
        for (const [k, v] of Object.entries(attributs)) e.setAttribute(k, v);
        if (texte) e.textContent = texte;
        return e;
    };
    const svg = creer('svg', { viewBox: '0 0 300 230', role: 'img', 'aria-label': 'Plan de l’entreprise, syndiqué·es par service' });
    for (const z of zones) {
        const [x, y, l, h] = z.plan;
        const part = Math.min(1, z.n / z.effectif / 0.3);
        const g = creer('g', { 'data-zone': z.id });
        g.append(creer('rect', {
            x, y, width: l, height: h, rx: 6,
            fill: z.n ? `rgba(227, 18, 31, ${0.22 + 0.68 * part})` : 'rgba(255, 255, 255, 0.05)',
            stroke: z.n ? '#ff8a90' : '#ffd23f',
            ...(z.n ? {} : { 'stroke-dasharray': '5 4' })
        }));
        g.append(creer('text', { x: x + l / 2, y: y + h / 2 - 2 }, z.section ? `★ ${z.court}` : z.court));
        g.append(creer('text', { x: x + l / 2, y: y + h / 2 + 12, class: 'compte' }, `${z.n} / ${z.effectif}`));
        g.addEventListener('click', () => choisir(z.id));
        svg.append(g);
    }
    return svg;
}

export class Interface {
    constructor() {
        this.fiche = null;
        this.apresFermeture = null;
        this.precedent = {};
        this.file = [];
        this.panneau = null; // réglages ou repères
        this.listeOrga($('liste-orga'), ORGANISATION);
        this.listeOrga($('liste-dates'), REPERES);
        $('liste-principes').append(...PRINCIPES.map((t) => el('li', null, t)));
        // Le choix de la personne est gardé sur l’appareil
        $('replier').addEventListener('click', () => {
            reglages.objectifs = $('liste-objectifs').hidden;
            memoriser();
            this.majRepli();
        });
        for (const b of document.querySelectorAll('[data-fermer]')) b.addEventListener('click', () => this.fermerPanneau());
        $('b-reglages').addEventListener('click', () => this.ouvrirPanneau('reglages'));
        $('b-reperes').addEventListener('click', () => this.ouvrirPanneau('reperes'));
    }

    // Tant que rien n’a été choisi, sur un petit écran le panneau se ferme à partir de la section
    majRepli(niveau = this.niveauVu || 1) {
        this.niveauVu = niveau;
        const petit = window.matchMedia('(max-width: 640px), (max-height: 500px)').matches;
        const ouvert = reglages.objectifs ?? !(petit && (niveau >= 2 || reglages.plan));
        $('liste-objectifs').hidden = !ouvert;
        $('alertes').hidden = !ouvert;
        $('effectif').hidden = !ouvert;
        $('replier').setAttribute('aria-expanded', ouvert);
        $('objectifs').classList.toggle('replie', !ouvert);
        const points = [...$('liste-objectifs').children];
        const alertes = $('alertes').children.length;
        $('niveau-compte').textContent = `${points.filter((li) => li.classList.contains('fait')).length}/${points.length}${alertes ? ` · ⚠️ ${alertes}` : ''}`;
        $('niveau-compte').hidden = ouvert;
    }

    listeOrga(dl, lignes) {
        for (const [a, b] of lignes) dl.append(el('dt', null, a), el('dd', null, b));
    }

    ouvrirPanneau(id) { this.fermerPanneau(); this.panneau = id; $(id).hidden = false; $(id).querySelector('button, input').focus(); }
    fermerPanneau() { if (this.panneau) { $(this.panneau).hidden = true; this.panneau = null; } }

    get bloque() { return !!this.fiche || !!this.panneau; }

    jauges(partie) {
        const valeurs = {
            'j-mob': [partie.sympathisants, String(partie.sympathisants)],
            'j-adh': [partie.adherents, String(partie.adherents)],
            'j-conf': [Math.round(partie.confiance), String(Math.round(partie.confiance))],
            'j-caisse': partie.faits.section ? [partie.caisse, `${partie.caisse.toLocaleString('fr-FR')} €`] : [-1, '🔒'],
            'j-opi': [Math.round(partie.opinion), String(Math.round(partie.opinion))],
            'j-rap': [partie.rapport, `${partie.rapport} %`]
        };
        const demandes = partie.demandesSyndiques.length + (partie.rival ? 1 : 0);
        $('n-demandes').hidden = !demandes;
        $('n-demandes').textContent = demandes;
        const nonLus = partie.courriers.filter((c) => !c.lu).length;
        $('n-courrier').hidden = !nonLus;
        $('n-courrier').textContent = nonLus;
        $('j-treso').textContent = `tréso ${partie.tresorerie.toLocaleString('fr-FR')} €`;
        $('j-dehors').textContent = partie.externe ? `+${partie.externe} dehors` : 'dedans';
        $('j-formes').textContent = partie.formes.impliquer ? `🎓${partie.formes.impliquer}` : '';
        // La barre sous « Syndiqués » : le chemin jusqu’à la prochaine compétence
        const prochaine = partie.competencesEtat().find((c) => !c.acquise);
        $('t-adh').style.width = prochaine ? `${Math.min(100, (partie.adherents / prochaine.seuil) * 100)}%` : '100%';
        $('j-adh').parentElement.title = prochaine ? `Prochaine compétence à ${prochaine.seuil} syndiqué·es : ${prochaine.nom}` : 'Toutes les compétences sont débloquées';
        const caisse = $('j-caisse').parentElement;
        caisse.classList.toggle('verrou', !partie.faits.section);
        caisse.title = partie.faits.section ? 'Caisse de grève' : 'La caisse de grève se débloque avec la section syndicale';
        for (const [id, [n, texte]] of Object.entries(valeurs)) {
            const avant = this.precedent[id];
            if (avant === n) continue;
            const e = $(id);
            e.textContent = texte;
            if (avant !== undefined) {
                const boite = e.parentElement;
                boite.classList.remove('monte', 'baisse');
                void boite.offsetWidth; // relance l'animation
                boite.classList.add(n > avant ? 'monte' : 'baisse');
            }
            this.precedent[id] = n;
        }
        $('t-conf').style.width = `${partie.confiance}%`;
        $('t-opi').style.width = `${partie.opinion}%`;
        $('t-rap').style.width = `${partie.rapport}%`;
    }

    objectifs(partie, niveau, heure) {
        const liste = partie.objectifs();
        const alertes = partie.alertes();
        const part = Math.round(100 * partie.adherents / EFFECTIF);
        const suivi = [
            partie.faits.section ? `Vie ${partie.vieSyndicale()} %` : '',
            partie.campagne ? `📣 ${partie.campagne.rang}/7` : '',
            partie.campagneCse ? `🗳️ ${partie.campagneCse.rang}/7` : '',
            partie.demarche.tournee ? `🗒️ ${partie.demarche.tournee.rang}/7` : '',
            partie.rival ? `⚠️ Concurrence ${partie.rival.audience} %` : ''
        ].filter(Boolean).join(' · ');
        const cle = JSON.stringify([partie.niveau, partie.jour, liste, part, partie.infos, partie.annee, partie.faits.section, partie.composition, partie.retraites, partie.faits.syndicat, Object.keys(partie.sections).length, suivi, alertes]);
        if (cle === this.cleObjectifs) return;
        this.cleObjectifs = cle;
        $('niveau-titre').textContent = `${partie.niveau}. ${niveau.titre}`;
        $('niveau-heure').textContent = `${partie.annee > 1 ? `An ${partie.annee} · ` : ''}J${partie.jour} · ${heure}`;
        const nbSections = Object.keys(partie.sections).length;
        const organisation = partie.faits.syndicat ? `★ Syndicat CGT Korvane${nbSections ? ` · ${nbSections} section${nbSections > 1 ? 's' : ''}` : ''}\n` : (partie.faits.section ? 'Section CGT\n' : '');
        $('effectif').textContent = `${organisation}${EFFECTIF} salarié·es · ${part} % syndiqué·es${partie.faits.section ? ` · ${partie.infos} % informé·es` : ''}${partie.retraites ? ` · ${partie.retraites} à la retraite` : ''}\n${partie.composition}${suivi ? `\n${suivi}` : ''}`;
        $('liste-objectifs').replaceChildren(...liste.map((o) => el('li', o.fait ? 'fait' : '', o.texte)));
        $('alertes').replaceChildren(...alertes.map((t) => el('li', '', t)));
        this.majRepli(partie.niveau);
    }

    message(texte, ton = 'info') {
        const m = el('div', `message ${ton}`, texte);
        $('messages').append(m);
        while ($('messages').children.length > 3) $('messages').firstChild.remove();
        setTimeout(() => m.remove(), 4200);
    }

    // Un texto qui arrive : on le touche pour le lire
    notifier(de, objet, ouvrir) {
        // Un seul texto à l’écran : les autres attendent dans la messagerie
        for (const ancien of $('messages').querySelectorAll('.sms')) ancien.remove();
        const b = el('button', 'message sms');
        b.type = 'button';
        b.append(el('small', null, `✉ ${de}`), el('strong', null, objet));
        b.addEventListener('click', () => { b.remove(); ouvrir(); });
        $('messages').append(b);
        setTimeout(() => b.remove(), 9000);
    }

    // Affiche une fiche ; la suite éventuelle s'enchaîne dans la même fenêtre
    ouvrir(fiche, apres = null) {
        if (!fiche) return;
        if (this.fiche) { this.file.push([fiche, apres]); return; }
        this.fermerPanneau();
        this.fiche = fiche;
        this.apresFermeture = apres;
        this.afficher();
    }

    fermer() {
        const apres = this.apresFermeture;
        this.fiche = null;
        this.apresFermeture = null;
        $('fenetre').hidden = true;
        if (apres) apres();
        if (!this.fiche && this.file.length) this.ouvrir(...this.file.shift());
    }

    // Une fenêtre qui attendait une réponse laisse la place, qu’elle soit affichée ou encore dans la file
    remplacer(ancienne, neuve) {
        if (this.fiche && this.fiche === ancienne) {
            if (neuve) { this.fiche = neuve; this.afficher(); } else this.fermer();
            return;
        }
        const i = this.file.findIndex(([f]) => f === ancienne);
        if (i < 0) this.ouvrir(neuve);
        else if (neuve) this.file[i][0] = neuve;
        else this.file.splice(i, 1);
    }

    choisir(ids) {
        const f = this.fiche;
        if (!f) return;
        const suite = f.suite ? f.suite(ids) : null;
        if (suite) { this.fiche = suite; this.afficher(); this.surChoix?.(); }
        else { this.fermer(); this.surChoix?.(); }
    }

    afficher() {
        const f = this.fiche;
        const voile = $('fenetre');
        voile.hidden = false;
        voile.classList.toggle('centre', ['histoire', 'niveau', 'nego', 'fin', 'plan', 'bilan', 'congres'].includes(f.genre) || !!f.multiple || !!f.menu);
        voile.classList.toggle('menu', !!f.menu);
        this.afficherTableau(f.tableau);
        $('f-genre').textContent = f.etiquette || GENRES[f.genre] || '';
        $('f-titre').textContent = f.titre;
        // Les trois temps de la conversation : écouter, renseigner, proposer
        const etapes = $('f-etapes');
        etapes.hidden = !f.etape || !!f.scene;
        [...etapes.children].forEach((li, i) => {
            li.classList.toggle('actif', i + 1 === f.etape);
            li.classList.toggle('fait', i + 1 < f.etape);
        });
        $('f-texte').textContent = f.texte || '';
        this.afficherScene(f, voile);
        $('f-sous').textContent = f.sousTexte || '';

        const plan = $('f-plan');
        plan.hidden = !f.zones;
        plan.replaceChildren();
        if (f.zones) plan.append(dessinerPlan(f.zones, (id) => {
            const b = $('f-choix').querySelector(`button[data-id="${id}"]`);
            if (b && !b.disabled) b.click();
        }));

        const lignes = $('f-lignes');
        lignes.hidden = !f.lignes;
        lignes.replaceChildren();
        for (const l of f.lignes || []) lignes.append(el('dt', null, l.nom), el('dd', null, l.texte));

        const vote = $('f-vote');
        vote.hidden = !f.vote;
        vote.replaceChildren();
        if (f.vote) {
            const urne = el('div', 'urne');
            const parts = [['pour', 'Pour', f.vote.pour], ['contre', 'Contre', f.vote.contre], ['abst', 'Abst.', f.vote.abstention]];
            const barres = parts.map(([c, nom, n]) => { const s = el('span', c, `${nom} ${n}`); s.style.flexGrow = '1'; urne.append(s); return [s, n]; });
            vote.append(urne, el('p', 'resultat', f.vote.adopte ? '✔ Adopté par l’assemblée' : '✘ Rejeté par l’assemblée'));
            if (f.vote.qui) vote.append(el('p', 'votants', `Votent ${f.vote.qui}.`));
            requestAnimationFrame(() => requestAnimationFrame(() => barres.forEach(([s, n]) => { s.style.flexGrow = String(Math.max(0.001, n)); })));
        }

        const zone = $('f-choix');
        zone.replaceChildren();
        const selection = new Set();
        let valider = null;
        let volet = null;
        if (f.menu) this.afficherMenu(f, zone);
        else f.choix.forEach((c, i) => {
            if (c.groupe && c.groupe !== volet) {
                volet = c.groupe;
                zone.append(el('h3', c.urgent ? 'urgent' : '', volet));
            }
            const b = el('button');
            b.type = 'button';
            b.dataset.id = c.id;
            // Une réponse attachée à un mot n’apparaît que si on l’a relevé
            if (f.scene && Object.values(f.scene.mots).includes(c.id)) b.hidden = true;
            if (f.scene && c.id === 'partir') b.classList.add('partir');
            if (c.urgent) b.classList.add('urgent');
            const corps = el('span');
            corps.append(document.createTextNode(c.label));
            if (c.bloque || c.detail) corps.append(el('small', null, c.bloque || c.detail));
            // En scène, pas de numéros : aucune réponse ne passe devant les autres
            if (!f.scene) b.append(el('span', 'num', String(i + 1)));
            b.append(corps);
            b.disabled = !!c.bloque;
            if (f.multiple) {
                b.setAttribute('aria-pressed', 'false');
                b.addEventListener('click', () => {
                    if (selection.has(c.id)) selection.delete(c.id);
                    else if (selection.size < f.multiple.max) selection.add(c.id);
                    b.setAttribute('aria-pressed', selection.has(c.id));
                    valider.disabled = selection.size < f.multiple.min;
                    valider.textContent = `${f.multiple.verbe || 'Soumettre à l’AG'} (${selection.size}/${f.multiple.max})`;
                });
            } else {
                b.addEventListener('click', () => this.choisir([c.id]));
            }
            zone.append(b);
        });
        if (f.multiple) {
            const verbe = f.multiple.verbe || 'Soumettre à l’AG';
            valider = el('button', 'valider', `${verbe} (0/${f.multiple.max})`);
            valider.type = 'button';
            valider.disabled = true;
            valider.addEventListener('click', () => this.choisir([...selection]));
            zone.append(valider);
        }
        $('fenetre').firstElementChild.scrollTop = 0;
        // En scène, aucune réponse n’est désignée d’avance : la fenêtre seule prend la main
        const cible = f.scene ? voile.firstElementChild : zone.querySelector('button:not(:disabled):not([data-onglet])');
        cible?.focus({ preventScroll: true });
    }

    afficherScene(f, voile) {
        const zone = $('f-scene');
        zone.hidden = !f.scene;
        voile.classList.toggle('scene', !!f.scene);
        voile.classList.toggle('vive', !!f.scene?.ligne);
        if (!f.scene) { zone.replaceChildren(); this.humeurVue = null; return; }
        dessinerScene(zone, f.scene, {
            avant: this.humeurVue,
            surMot: (id) => {
                const b = $('f-choix').querySelector(`button[data-id="${id}"]`);
                if (!b) return;
                b.hidden = false;
                b.classList.add('revele');
                b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }
        });
        this.humeurVue = { qui: f.scene.qui, humeur: f.scene.humeur };
    }

    // Le menu : ce qui presse en haut, un onglet par volet, une tuile par action
    afficherMenu(f, zone) {
        const tuile = (c, classe) => {
            const b = el('button', classe);
            b.type = 'button';
            b.dataset.id = c.id;
            b.disabled = !!c.bloque;
            const corps = el('span', 'corps', c.label.replace(/^(📩|✊)\s*/u, ''));
            if (c.bloque || c.detail) corps.append(el('small', null, c.bloque || c.detail));
            if (classe !== 'pied') b.append(el('span', 'icone', icone(c.id)));
            b.append(corps);
            b.addEventListener('click', () => this.choisir([c.id]));
            return b;
        };
        const presse = f.choix.filter((c) => c.urgent);
        const pied = f.choix.filter((c) => c.groupe === 'Aussi');
        const reste = f.choix.filter((c) => !c.urgent && c.groupe !== 'Aussi');
        const volets = [...new Set(reste.map((c) => c.groupe))];

        if (presse.length) {
            const bloc = el('div', 'presse');
            bloc.append(el('h3', 'urgent', '🔴 En priorité'), ...presse.map((c) => tuile(c, 'tuile urgent')));
            zone.append(bloc);
        }
        const onglets = el('div', 'onglets');
        onglets.setAttribute('role', 'tablist');
        const grilles = volets.map((v) => {
            const grille = el('div', 'grille');
            grille.append(...reste.filter((c) => c.groupe === v).map((c) => tuile(c, 'tuile')));
            return grille;
        });
        const montrer = (v) => {
            this.onglet = v;
            volets.forEach((x, i) => {
                grilles[i].hidden = x !== v;
                onglets.children[i].setAttribute('aria-selected', String(x === v));
            });
        };
        for (const v of volets) {
            const [image, ...nom] = v.split(' ');
            const b = el('button', 'onglet');
            b.type = 'button';
            b.setAttribute('role', 'tab');
            b.dataset.onglet = v;
            const n = reste.filter((c) => c.groupe === v).length;
            b.append(el('span', 'icone', image), el('span', null, nom.join(' ')), el('em', null, String(n)));
            b.addEventListener('click', () => montrer(v));
            onglets.append(b);
        }
        const bas = el('div', 'pied-menu');
        bas.append(...pied.map((c) => tuile(c, 'pied')));
        zone.append(onglets, ...grilles, bas);
        if (volets.length) montrer(volets.includes(this.onglet) ? this.onglet : volets[0]);
    }

    // En tête du menu : la santé du syndicat et sa présence dans les services
    afficherTableau(t) {
        const zone = $('f-tableau');
        zone.hidden = !t;
        zone.replaceChildren();
        if (!t) return;
        if (t.vie !== undefined) {
            const ligne = el('p', `vie ${t.vie >= 70 ? 'bien' : (t.vie < 40 ? 'mal' : '')}`);
            const barre = el('span', 'barre-vie');
            const plein = el('i');
            plein.style.width = `${t.vie}%`;
            barre.append(plein);
            ligne.append(el('span', null, 'Vie du syndicat'), barre, el('strong', null, `${t.vie} %`));
            zone.append(ligne);
        }
        if (t.services) {
            const ul = el('ul', 'services');
            for (const s of t.services) ul.append(el('li', s.n ? 'la' : '', `${s.court} ${s.n || '—'}`));
            zone.append(ul);
        }
        for (const n of t.notes || []) zone.append(el('p', `note ${n.ton || ''}`, n.texte));
    }

    // Touches 1 à 9 pour choisir, Échap pour les choix sans conséquence
    touche(e) {
        if (!this.fiche) return false;
        // Au clavier : seulement ce que l’on voit, sans les onglets
        const boutons = [...$('f-choix').querySelectorAll('button:not([data-onglet])')].filter((b) => b.offsetParent);
        const n = parseInt(e.key, 10) || (e.code.startsWith('Digit') ? parseInt(e.code.slice(5), 10) : 0);
        if (n >= 1 && n <= boutons.length) { boutons[n - 1].click(); return true; }
        if (e.key === 'Escape') {
            const neutre = boutons.find((b) => ['ok', 'non', 'partir', 'attendre'].includes(b.dataset.id));
            neutre?.click();
            return true;
        }
        return false;
    }

    // ---------- Flèche vers l'objectif ----------
    fleche(info) {
        const f = $('fleche');
        f.hidden = !info;
        if (!info) return;
        f.querySelector('.pointe').style.transform = `rotate(${info.angle}rad)`;
        const texte = `${info.nom} · ${Math.round(info.distance)} m`;
        const t = f.querySelector('.texte');
        if (t.textContent !== texte) t.textContent = texte;
    }

    agir(texte) {
        const b = $('b-agir');
        b.hidden = !texte;
        if (texte && b.dataset.texte !== texte) { b.dataset.texte = texte; b.textContent = texte; }
    }
}
