# Avant de signer : studio vidéo

Produit un Reel vertical (1080 × 1920, 25 i/s) à partir d'un fichier d'épisode : voix française, maquettes 3D, sous-titres, musique et couverture. Tout est généré sur place, sans compte ni clé (la voix se télécharge depuis Hugging Face).

```bash
./produire.sh installer                                  # une fois par machine
./produire.sh apercu episodes/X.json sortie/X            # voix, planche des plans, couverture
./produire.sh video  episodes/X.json sortie/X            # video.mp4 + controle.jpg
```

`apercu` affiche chaque phrase et ce que la reconnaissance vocale en comprend : un écart important signale une mauvaise prononciation, à corriger en reformulant la phrase. Toujours regarder `planche.jpg` et `couverture.png` avant de lancer `video`. Modèles de fichier : `episodes/*.json`.

## Format d'un épisode

- `titre` : numéro ou `ACTU` / `CONSEIL`, affiché après « AVANT DE SIGNER ».
- `bandeau` : `Images et voix IA` pour une actu ou un conseil ; `Cas reconstitué, images et voix IA` dès qu'une histoire est inventée.
- `regle` : phrase affichée en grand, 60 à 90 caractères.
- `couverture` : `{set, cam, o, l1, l2, l1plain, sub}`. `l1` crème (barré sauf si `l1plain: 1`), `l2` rouge, 13 caractères maximum chacun ; `sub` 32 maximum. La couverture ne donne pas la réponse.
- `lignes` : `{dit, affiche?, pause, plans: [...]}`. `dit` est lu, `affiche` remplace le texte du sous-titre (dit « un virgule sept », affiche « 1,7 »). `pause` en secondes, de 0,12 à 0,8.
- Un plan : `{set, cam, o}` plus, au choix, `big` (grand texte en haut, 14 caractères maximum), `red: 1`, `strike: 1`, `rule: 1` (affiche `regle` à la place du sous-titre), `hush: 1` (coupe la musique).

Changer de plan toutes les 3 secondes au plus : deux plans pour une phrase de plus de 3 s. Ne pas mettre `big` si le décor porte déjà ce montant. Le rouge est réservé à l'argent perdu ou au point d'alerte.

## Décors

| set | cam | o |
|---|---|---|
| building | w large, l gauche, t pancarte, n fenêtre, h haut | `lit:[32]` ou `[]`, `tag`, `tag2` (remplace tag en cours de plan), `tagRed`, `tag2Red`, `strike`, `people:1` |
| house | w | `tag` |
| listing | w, d ligne du bas, p prix | `bien`, `price`, `date` (ligne du bas), `hot:1` (ligne rouge), `hide:1` (ligne masquée), `two:1` |
| calendar | w, l | `from:[haut,bas]`, `to:[haut,bas]`, `s` (taille, 480 pour un chiffre, 290 pour un mot), `red:1`, `at:.05` pour tourner vite |
| kitchen | w, c couple, s vendeur, k | `say` (bulle), `w` largeur de bulle, `red`, `lean:1`, `turn:1` |
| offer | w table, s vendeur | `price` (texte libre court), `strike`, `red`, `solo:1`, `no:1` (il se détourne) |
| docs | w, s tranche, u haut de page, d ligne | `title`, `pg`, `line:["ligne 1","ligne 2"]`, `hot:1`, `n` épaisseur (4 à 84) |
| roof | w, c | |
| envelope | w | `amount` |
| scale (DPE) | w, c, b | `from`, `to` : F et E, F seul, ou E seul |
| heater | w, c | `day:1` |
| coef | w, l | `a`, `b` : deux grands textes courts, b remplace a |
| filter | w, r | `max`, `prix`, `off:1` |
| barres | w, l | `valeurs:[{v:3.1,t:"3,1 %",l:"2025",hot:1}]` 2 à 4 barres ; `zero:false` seulement si l'écart est illisible, et le dire |
| door | w | |

À savoir : `listing` affiche « En ligne depuis 11 mois » et `docs` « Procès-verbal d'assemblée, page 11 » par défaut, donc toujours renseigner `date` (ou `date: 0`), `title` et `pg`. Avec `rule`, le bas de l'image est couvert : préférer `docs` w, `building`, `barres` ou `scale` w. Les sous-titres couvrent aussi le tiers inférieur.

## Écriture

45 à 60 secondes, 120 à 160 mots, français parlé.

1. **0-3 s :** le fait le plus fort ou la perte, avec son chiffre, sans l'expliquer.
2. **3-12 s :** un indice précis, non nommé.
3. **12-22 s :** ce que tout le monde croit, présenté comme raisonnable.
4. **Relance :** une phrase de moins de 6 mots, avec `hush`.
5. **Conséquence concrète** pour un vendeur ou un acheteur, en euros ou en mois si la source le permet.
6. **Révélation**, après les deux tiers.
7. **Règle** en une phrase, puis une question ou l'annonce du lendemain. N'annoncer un sujet précis que s'il est certain.

## Exactitude

- Une actu se vérifie sur deux sources concordantes, dont une officielle dès qu'il s'agit d'une loi, d'un taux réglementé ou d'une aide (Légifrance, service-public, ministère, Banque de France, INSEE, Notaires de France).
- Distinguer voté, promulgué, en vigueur et simplement annoncé.
- Tout chiffre dit à l'écran figure dans une source. Un exemple chiffré est présenté comme un exemple.
- Ni conseil d'investissement personnalisé, ni prise de position politique.

## Avant publication

- **Accroche :** comprise sans le son en 3 s, et elle ne donne pas la réponse.
- **Impact :** on sait nommer qui l'enverrait à qui.
- **Rythme :** un plan toutes les 3 s au plus, deux relances, 65 s maximum.
- **Exactitude :** aucun doute restant.

Voix : « estelle », Pocket TTS de Kyutai (CC BY 4.0, mention à garder dans la légende ou la bio), fixée dans `moteur/voix.txt` ; ne pas en changer d'un épisode à l'autre. Chaque phrase est refaite jusqu'à 5 fois si elle est mal comprise ; reformuler celles marquées `A VERIFIER` quand l'écart n'est pas un simple homophone. Secours si Hugging Face est inaccessible : `"voix": "4"` dans l'épisode, en le signalant dans le message d'envoi. Musique et effets : synthétisés par `moteur/music.py`.
