# La formation de Rémi et le mode automatique

## Pourquoi

Le jeu doit servir d'outil de formation à la syndicalisation. Deux demandes :

- la formation de Rémi doit peser sur la partie, **avec des effets progressifs** et non tout ou rien ;
- un mode où l'on règle Rémi (ses formations, le temps passé avec les collègues…) et où la partie se joue toute seule.

## La formation de Rémi (`js/parcours.js`)

Quatre stages : « S'impliquer dans la CGT », « Renforcer la CGT : des principes, des actes », « Mener la démarche pour gagner », « Formation au mandat ». « S'impliquer » vient en premier.

- Chaque savoir-faire va de 0 à 100 %.
- Au retour d'un stage : une première base de 40 %. Ensuite chaque mise en pratique ajoute un peu, de moins en moins vite.
- Sans stage : on apprend sur le tas, plafonné à 30 %.

| Stage | Ce qu'il change, à proportion de la maîtrise |
| --- | --- |
| S'impliquer | Les collègues acceptent plus volontiers d'agir |
| Renforcer | Adhésions plus fréquentes, une fausse piste écartée de plus en plus souvent, campagne de syndicalisation plus forte |
| Mener la démarche | Plus de voix aux élections du CSE |
| Mandat | Meilleure offre à la négociation |

En jeu à plusieurs, la formation de Rémi ne sert pas à un camarade invité qui parle à sa place.

## Le mode automatique (`js/auto.js`, `js/auto-vue.js`)

- Deux « Rémi » réglés côte à côte : formations, temps avec les collègues, écouter ou proposer tout de suite, tenir parole ou non, décider avec les syndiqué·es ou seul, former les camarades.
- 100 parties chacun, sur les mêmes hasards. Résultats : issues, syndiqué·es, voix, rapport de force, durée, et le récit d'une partie.
- Les parties se jouent avec les règles du jeu, sans écran ; les tests utilisent le même joueur automatique.
- La page le dit : ces chiffres sortent des règles du jeu, pas de statistiques réelles.

## Pas encore fait

- « Animer le syndicat » : en attente du support.
- La campagne en trois temps (avant, pendant, après) de « Mener la démarche pour gagner ».
- Le choix du rôle (Rémi, nouvelle syndiquée, élue au CSE).
