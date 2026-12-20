const translations = new Map(`Nouveau projet|New project
＋ Nouveau|＋ New
Ouvrir|Open
Enregistrer|Save
Annuler · Ctrl Z|Undo · Ctrl Z
Rétablir · Ctrl Maj Z|Redo · Ctrl Shift Z
↓　Exporter|↓　Export
Préréglages|Presets
Rechercher…|Search…
Toutes les catégories|All categories
Peinture|Painting
Mécanique|Mechanical
Motifs|Patterns
Nom du projet|Project name
Inversé|Inverted
Taille réelle|Actual size
Ajuster|Fit to view
Aperçu|Preview
Graine|Seed
Nouvelle graine|Randomize seed
Disque|Circle
Polygone|Polygon
Anneau|Ring
Dégradé linéaire|Linear gradient
Dégradé radial|Radial gradient
Bruit|Noise
Transformation|Transform
Répétition|Linear array
Grille|Grid
Réseau radial|Radial array
Dispersion|Scatter
Miroir|Mirror
Déformation|Noise warp
Érosion|Erode
Dilatation|Dilate
Biseau|Bevel
Bombé|Dome
Flou|Blur
Niveaux|Levels
Inversion|Invert
Seuil|Threshold
Grain|Grain
Enveloppe|Falloff
Torsion|Twist
Quantification|Posterize
Calcul…|Rendering…
Erreur|Error
Aucun résultat|No results
Rayon|Radius
Largeur|Width
Hauteur|Height
Côtés|Sides
Longueur|Length
Arrondi|Rounding
Nombre|Count
Opacité|Opacity
Quantité|Amount
Force|Strength
Fréquence|Frequency
Forme|Shape
Intérieur|Inner
Extérieur|Outer
Profil|Profile
Sommet|Top
Exposant|Exponent
Colonnes|Columns
Lignes|Rows
Pas X|Spacing X
Pas Y|Spacing Y
Décalage|Stagger
Centrer|Center
Conserver|Keep original
Inverser|Flip
Taille min|Min size
Taille max|Max size
Angle min|Min angle
Angle max|Max angle
Niveau min|Min intensity
Niveau max|Max intensity
Douceur|Softness
Noir entrée|Input black
Blanc entrée|Input white
Noir sortie|Output black
Blanc sortie|Output white
Échelle X|Scale X
Échelle Y|Scale Y
Rayon X|Radius X
Rayon Y|Radius Y
Paliers|Steps
Monter|Move up
Descendre|Move down
Dupliquer|Duplicate
Renommer|Rename
Supprimer|Delete
Valider|Apply
Sans titre|Untitled
Limite atteinte|Limit reached
Limite de 64 calques|64 layer limit
Réinitialiser|Reset
Calques|Layers
＋ Ajouter|＋ Add
Ajouter un calque|Add layer
Ajouter un modificateur|Add modifier
Modifier la primitive|Change primitive
Remplacer la primitive|Replace primitive
Remplacer|Replace
Modificateurs|Modifiers
Exporter un PNG|Export PNG
Résolution (px)|Resolution (px)
Inverser les gris|Invert grayscale
Télécharger le PNG|Download PNG
Calcul en cours…|Rendering…
Annuler|Cancel
Encodage PNG…|Encoding PNG…
Échec du rendu|Render failed
Fichier trop volumineux|File too large
Projet incompatible ou incomplet|Invalid or incomplete project
Trop de copies superposées. Réduisez la taille ou le nombre.|Too many overlapping copies. Reduce size or count.
Rosace solaire|Solar Rosette
Paramètres|Settings
Langue|Language
Déplacer|Move
Naviguer|Pan
Géométrie|Geometry
Dégradés|Gradients
Générateurs|Generators
Disposition|Layout
Déformations|Deform
Relief et contours|Depth & edges
Tonalité et texture|Tone & texture
Masquer|Hide
Afficher|Show
Activer|Enable
Désactiver|Disable
Isoler|Solo
Tous les calques|All layers
Comparer|Compare
Avant|Before
Après|After
Écart|Difference
Aucun changement visible|No visible change
Calque masqué|Hidden layer
Effet désactivé|Disabled modifier
Déplacer le calque sélectionné|Move selected layer
Déplacer la vue|Pan canvas
Voir l’effet sur le rendu|Compare modifier on final result
Calque isolé|Solo layer
La graine agit sur les effets aléatoires|Seed affects random effects
Ajouter une primitive|Add primitive
Fermer|Close
Utilisez les flèches pour changer l’ordre|Use arrows to reorder`.split('\n').map(s=>s.split('|')))
let language='en'
try{language=localStorage.getItem('omni.lang')==='fr'?'fr':'en'}catch{}
function tr(s){return language==='en'?translations.get(s)??s:s}
const optionsFR={max:'Maximum',min:'Minimum',replace:'Remplacer',subtract:'Soustraction',add:'Addition',difference:'Différence',screen:'Écran',multiply:'Produit',uniform:'Uniforme',cluster:'Groupé',rect:'Rectangle',disk:'Disque',circle:'Cercle',ellipse:'Ellipse',linear:'Linéaire',smooth:'Lissé',both:'Les deux',fixed:'Fixe',tangent:'Tangente',value:'Valeur'}
function opt(v){return language==='fr'?optionsFR[v]||v:v==='Générique'?'Generic':v}
const categories=[
['Géométrie','circle ellipse roundedRect polygon capsule ring star'],
['Dégradés','linearGradient radialGradient'],['Générateurs','noise voronoi'],
['Disposition','transform linearArray gridArray radialArray scatter mirror'],
['Déformations','noiseWarp twist erode dilate'],
['Relief et contours','bevel dome blur directionalBlur'],
['Tonalité et texture','levels invert threshold noiseMultiply falloff posterize']
].map(([label,ids])=>[label,ids.split(' ')])
categories.unshift(['Splines',['spline','blade','leaf','clump','branch','foliage']])
Object.assign(optionsFR,{oval:'Ovale',lance:'Lancéolée',lobed:'Lobée',needle:'Aiguille'})
for(let row of `Tige Bézier|Bézier stem
Feuille|Leaf
Brin d’herbe|Grass blade
Touffe|Clump
Ramification|Branches
Feuillage|Foliage
Épaisseur|Thickness
Effilement|Taper
Largeur du limbe|Leaf width
Denture|Serration
Nervures|Veins
Tiges|Shoots
Ouverture °|Spread °
Base|Base
Variation|Variation
Branches|Branches
Début|Start
Fin|End
Portée|Reach
Courbure|Bend
Réduction|Width ratio
Par paires|Paired
Densité|Density
Taille feuille|Leaf size
Nuances|Shading
Courbe|Curve
Poignées|Handles
Tracé source|Source path
Croissance|Growth
Ajouter une tige|Add stem
Réinitialiser la courbe|Reset curve
Modifier les quatre points de Bézier|Edit the four Bézier points
Les effets de croissance précèdent les filtres.|Growth modifiers come before filters.
Reduce branch density or leaf size|Reduce branch density or leaf size`.split('\n')){let [a,b]=row.split('|');translations.set(a,b)}
Object.assign(optionsFR,{edges:'Joints',cells:'Cellules',distance:'Distance'})
for(const [a,b] of Object.entries({'Étoile':'Star','Voronoï':'Voronoi','Flou directionnel':'Directional blur','Pointes':'Points','Rayon interne':'Inner ratio','Rendu':'Output','Irrégularité':'Jitter','Joint':'Seam width'}))translations.set(a,b)
