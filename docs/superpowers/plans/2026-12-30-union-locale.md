# Union locale : plan de réalisation

**Spec :** `docs/superpowers/specs/2026-12-30-union-locale-design.md`
**Exécution :** dans la session, sans sous-agent. Branche `jeu-rapport-de-force`, sans fusion.

## Contraintes
- Three.js 0.188.0 par l'importmap existante ; aucun fichier image ni son.
- La partie enregistrée de Korvane (`rapport-de-force-partie`) n'est jamais modifiée par l'UL.
- L'UL enregistre sous `rapport-de-force-ul`.
- Règles sans DOM, testables avec node.

## Points à surveiller
1. Revenir à l'accueil depuis l'histoire ne doit rien effacer.
2. Une sauvegarde UL illisible ne doit pas bloquer le jeu.
3. Plus assez de camarades : les choix sont grisés, on peut toujours clore la semaine.
4. Petit écran : le local reste visible et le rond du pouce fonctionne.
5. Aucune erreur de console sur l'une ou l'autre vue.

## Tâches
- [ ] 1. `js/ul-donnees.js`, `js/ul.js` (classe `Union` : `demandes()`, `fiche(id)`, `decider(id, choix)`, `clore()`, `congres()`, `exporter()`, `Union.restaurer()`) et `tests/jeu-rapport-de-force/union.mjs` (accompagner fait mieux que faire à la place, qui fait mieux que laisser ; reprise identique ; jamais de camarades négatifs).
- [ ] 2. `js/reglages.js` et `js/manche.js`, sortis de `main.js` sans changer son comportement.
- [ ] 3. `js/ul-lieu.js`, `js/ul-vue.js`, HTML et CSS du second point de vue.
- [ ] 4. Retour en arrière dans l'histoire, lien vers l'accueil dans la pause, effacement de l'ancienne partie seulement à la fin de l'histoire.
- [ ] 5. `navigateur.mjs` : les deux vues sur écran de téléphone ; captures relues ; flux GitHub.
