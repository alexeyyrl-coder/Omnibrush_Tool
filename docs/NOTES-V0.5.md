# Omnibrush 0.5.0 • Pilote

Ouvrir Omnibrush.html dans un navigateur de bureau récent. Aucune installation ni connexion requise. L’anglais est la langue initiale. Settings permet de passer en français.

## Premier brush

1. Choisir Hex Bolt dans Presets. Ajuster longueur et rayon dans Quick. La liste au-dessus des curseurs permet de choisir le polygone ou le socle.
2. Pour adoucir la forme entière, ouvrir Finish et ajouter Blur. Layers donne accès aux calques et à la pile détaillée. Les flèches changent l’ordre. Le mode Curve isole la source avant les transformations. Revenir à Move pour retrouver le résultat complet.
3. Test stroke présente un trait en S. Effacer, tracer, ajuster la taille, l’espacement et le flux. Ces réglages servent à l’essai sur toile. Le fichier alpha contient l’empreinte seule.
4. Export calcule le composite final. Vérifier la polarité et choisir une taille. Cocher ZIP with recipe pour garder les paramètres avec l’image. Save conserve un projet JSON modifiable. My brushes stocke des copies dans le navigateur. Les données locales peuvent disparaître au nettoyage, en navigation privée ou selon la gestion de file://. Conserver les JSON importants sur disque.

## Import dans les logiciels cibles à vérifier

- Photoshop. PNG 8 bits inversé, 2048 px. Ouvrir puis Édition > Définir une forme prédéfinie. Vérifier que le fond blanc ne peint pas.
- Painter. PNG gris 16 bits, blanc actif. Importer comme Alpha, appliquer sur un matériau de test, vérifier le relief et les contours.
- ZBrush. TIFF gris 16 bits sans compression, Alpha > Import. Tester en DragRect avec ZAdd puis ZSub et vérifier le niveau de base.
- Générique. PNG 8 ou 16 bits. L’inversion du profil agit après toutes les opérations de finition. L’histogramme représente un aperçu à 256 px.

## Projets, données et compilation

Versions algorithmiques 1 (ancien rendu) et 2 (nouveau moteur). Les anciens JSON valides conservent le moteur initial. L’action de migration est annulable. Si une ancienne duplication a créé des identifiants en conflit, l’import sera refusé. Conserver l’original.
Node 24. Exécuter node build.cjs pour assembler le HTML depuis dist. Pour servir les fichiers, npm run local. Les scripts de test utilisent /tmp sous Linux. Pour lancer la vérification, exécuter node test.cjs, node verify.cjs, node studio.cjs, node probe.cjs, node compatibility.cjs et node invariants.cjs. Les rapports JSON et journaux inclus proviennent du développement. node render-audit.cjs 512 ou 2048 teste les 60 recettes de référence. L’archive Studio.zip fournit les huit ajouts en PNG16 de 512 px et JSON. Voir TESTS.md pour les limites.
