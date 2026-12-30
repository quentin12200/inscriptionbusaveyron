# L'union locale : second point de vue du jeu « Rapport de force »

## Pourquoi
Le jeu devient un support de formation à la syndicalisation. Après l'entreprise, le joueur voit le rôle de l'union locale, sans leçon affichée : la règle se comprend par ses conséquences.

## Ce qui est décidé
- Même page, même ville fictive (Valmerande, environ 10 000 habitants). Le point de vue se choisit sur l'écran d'accueil.
- Rémi est le personnage joué : élu à la commission exécutive de l'UL sur proposition de son syndicat.
- Le lieu : le local en 3D, Josiane à la permanence, la secrétaire générale, la table de réunion, le plan de la ville au mur.
- Quinze syndicats CGT sur le territoire, dont Korvane. La CGT est la première organisation mais manque dans plusieurs entreprises.
- Chaque semaine, plus de demandes que de camarades disponibles.
- Faire à la place va vite mais n'aide pas le syndicat à tenir ; accompagner prend plus de temps, puis le syndicat tient seul et vient aider les autres.
- Fin : le congrès de l'UL et le bilan de l'année.
- Première version courte : quatre semaines.
- Dans l'histoire de départ, on peut revenir en arrière (page précédente, puis accueil), sans rien perdre d'une partie enregistrée.

## Approches envisagées
1. Ajouter l'UL dans `main.js` à côté de la ville : une seule boucle, mais un fichier déjà très long et un risque de casser le jeu en ligne.
2. **Retenue** : des modules à part (`ul.js` règles, `ul-donnees.js` textes, `ul-lieu.js` local en 3D, `ul-vue.js` écran), chargés seulement avec `?vue=ul`. Réutilise la foule, les fenêtres et le son. La partie de Korvane n'est pas touchée.
3. Une seconde page HTML : plus simple à isoler, mais deux pages à maintenir et le choix du point de vue devient un lien entre sites.

## Hors de cette version
Vue union départementale, nouveau style graphique, situations tirées de courriers (à relire avant).

## Contraintes
Tout est fabriqué par le code. Aucun nom réel, aucune date ni citation inventée. Sauvegarde sur l'appareil, sous une clé séparée.
