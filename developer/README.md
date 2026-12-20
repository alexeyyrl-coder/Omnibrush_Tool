# Développement

Depuis ce dossier, avec Node 24, exécuter `node build.cjs` pour reconstruire ../Omnibrush.html à partir de dist. Les scripts ne nécessitent aucune dépendance npm. Les tests de fichiers utilisent /tmp sur Linux.

- `node test.cjs` puis `node verify.cjs` pour le moteur et les contrôles complémentaires.
- `node studio.cjs` pour les huit recettes Studio et leur archive.
- `node invariants.cjs`, `node compatibility.cjs` et `node probe.cjs` pour les tests de comparaison et les sondes historiques.
- Pour les tests UI, servir le dossier parent avec `python3 -m http.server 6789 -d ..` et ouvrir http://localhost:6789/developer/ui-test.html dans un profil de test vierge. Cette page simule des modifications de projet et change la langue. Utiliser une origine réservée aux tests.
- results contient les journaux de cette version. archive-v05 contient ceux de la précédente. legacy sert à la comparaison avec la V0.3.
