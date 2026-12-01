// Génère ajouts/modifs-moteur.json : FAP supprimé, EGR shuntée, reprogrammation Stage 1 (210 ch / 430 N·m)
// Usage : node tools/build-ajout-modifs.js
const fs = require('fs');
const path = require('path');
global.window = {};
require('../tech-presets.js');

const preset = window.TECH_PRESETS.find((p) => p.label.startsWith('Renault Vel Satis'));
const rowId = (label) => {
  const i = preset.rows.findIndex((r) => r.label === label);
  if (i < 0) throw new Error('ligne introuvable : ' + label);
  return 'p-' + i; // ids attribués par applyPreset
};
const REMAP = 'Stage 1 — 210 ch / 430 N·m';
const today = '2026-12-01';

const add = {
  vehicleSet: { fap: 'supprime', egr: 'shuntee', remap: REMAP },
  planUpdates: {
    // Plus de FAP : plus de régénération à provoquer
    'fap': { enabled: false },
    'diag-fap': {
      name: 'Diagnostic moteur (valise)',
      tips: 'Moteur reprogrammé, FAP supprimé, EGR shuntée : lire les codes défaut à chaque vidange (aucun ne doit réapparaître), et si possible relever la pression de suralimentation et la pression de rail en pleine charge (une surpression ou une sous-pression du turbo se voit vite). Une interface OBD + logiciel compatible Renault suffit, sinon un garage.',
    },
    'niveaux': {
      tips: 'Jauge d\'huile toutes les 2 semaines ou à chaque plein. Avec le FAP supprimé, le risque de gazole dans l\'huile disparaît. Une consommation d\'huile qui augmente fait plutôt penser au turbo, plus sollicité avec la reprog. Liquide de refroidissement (moteur froid), liquide de frein, lave-glace.',
    },
    'vidange': {
      tips: 'Moteur reprogrammé : ne pas dépasser 15 000 km / 1 an, et garder une huile de qualité à la norme RN0720 (5W30 C4). Moteur tiède, joint de bouchon neuf, remplir progressivement en vérifiant à la jauge.',
    },
    'chaine-check': {
      tips: 'Moteur M9R à chaîne : pas de remplacement périodique. Écouter un cliquetis au démarrage à froid (chaîne allongée) → faire contrôler. Avec le couple augmenté par la reprog, respecter la RN0720 et l\'intervalle de vidange (15 000 km / 1 an).',
    },
  },
  planItems: [
    { id: 'embrayage-check', name: 'Contrôle embrayage + volant moteur bimasse', category: 'Transmission', kind: 'check', intervalKm: 15000, intervalMonths: 12, difficulty: 'facile',
      parts: '—',
      tips: 'La reprog passe le couple de 360 à 430 N·m : l\'embrayage et le volant moteur bimasse d\'origine encaissent plus que prévu. Test patinage : en 5e ou 6e vers 1 800 tr/min, accélère à fond → le régime ne doit pas monter plus vite que la vitesse. Signes du volant bimasse : vibrations au ralenti, claquement à l\'arrêt du moteur, à-coups au démarrage. Au remplacement, prévoir un kit renforcé adapté au couple.' },
    { id: 'admission-check', name: 'Contrôle turbo et durites d\'admission', category: 'Moteur', kind: 'check', intervalKm: 15000, intervalMonths: 12, difficulty: 'facile',
      parts: 'Colliers de durite de rechange',
      tips: 'Plus de pression de turbo avec la reprog : contrôler les durites et l\'échangeur (traces d\'huile, fissures, colliers desserrés), écouter un sifflement anormal, surveiller la fumée bleue (huile) ou noire à l\'accélération. Après un trajet rapide, laisser tourner le moteur 30 s au ralenti avant de le couper pour ménager le turbo.' },
  ],
  upsert: {
    tech: [
      { id: rowId('Moteur'), section: 'id', label: 'Moteur', value: `2.0 dCi M9R, common rail, turbo — d'origine 175 ch (127 kW) / 360 N·m ; reprogrammé ${REMAP}`, notes: 'La carte grise indique toujours la puissance d\'origine.' },
      { id: rowId('Additif FAP'), section: 'fluids', label: 'FAP / additif', value: 'FAP supprimé : aucun additif, plus de régénération.' },
      { id: 't-modifs', section: 'misc', label: 'Modifications moteur', custom: true,
        value: 'FAP supprimé · vanne EGR shuntée · reprogrammation Stage 1 (210 ch / 430 N·m)',
        notes: 'Infos à garder avec les factures : préparateur, date, kilométrage, fichier d\'origine sauvegardé (indispensable pour revenir en arrière).' },
      { id: 't-hist-fap', section: 'misc', label: 'Historique FAP', custom: true,
        value: 'Nettoyage préventif par un garagiste en septembre 2026, à la demande du vendeur. FAP supprimé depuis (ou à cette occasion : à vérifier sur la facture).' },
    ],
  },
  issues: [
    { id: 'iss-conformite', date: today, source: 'Modifications moteur', priority: 'medium', status: 'open', difficulty: 'pro',
      title: 'FAP supprimé, EGR shuntée, reprog : assurance et conformité',
      why: 'En France, supprimer ou neutraliser un dispositif antipollution (FAP, EGR) est interdit. Le Code de la route (art. L318-3) prévoit jusqu\'à 7 500 € d\'amende. Au contrôle technique, un FAP absent ou manifestement modifié peut être classé en défaillance majeure, ce qui impose une contre-visite. Le CT du 19/11/2026 est passé, mais rien ne garantit que ce sera encore le cas au prochain. Côté assurance, une puissance augmentée et non déclarée est une fausse déclaration : en cas de sinistre, l\'assureur peut réduire ou refuser l\'indemnisation, même si tu n\'es pas responsable.',
      todo: '1) Récupère les factures de la reprog et de la suppression : préparateur, date, kilométrage, et surtout le fichier d\'origine du calculateur.\n2) Déclare la reprogrammation à ton assureur (puissance réelle : 210 ch) pour rester couvert.\n3) Prévois le prochain CT (avant le 19/11/2028) : le plus sûr est de remettre un FAP et de repasser la cartographie FAP/EGR activés (le Stage 1 peut être conservé sur une cartographie qui garde le FAP).\n4) Garde ces infos dans la doc technique (ligne « Modifications moteur »).',
      parts: 'Remise en conformité : FAP neuf ou reconditionné + reprogrammation FAP/EGR actifs.',
      cost: 'Remise en conformité : très variable, compter plusieurs centaines d\'euros à plus de 1 000 € (devis à demander)' },
  ],
};

const out = { app: 'carnet-auto', kind: 'ajout', id: 'modifs-moteur', add, files: [] };
const dir = path.join(__dirname, '..', 'ajouts');
fs.writeFileSync(path.join(dir, 'modifs-moteur.json'), JSON.stringify(out));
const idxPath = path.join(dir, 'index.json');
const idx = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
idx.patches = idx.patches.filter((x) => x.id !== 'modifs-moteur');
idx.patches.push({ id: 'modifs-moteur', match: ['renault', 'vel'], file: 'ajouts/modifs-moteur.json',
  title: 'Moteur : FAP supprimé, EGR shuntée, reprog Stage 1 (210 ch / 430 N·m)',
  description: 'Met à jour la fiche véhicule et la doc technique et adapte le plan d\'entretien : plus de régénération FAP, ajout des contrôles embrayage/volant bimasse et turbo/admission. Ajoute aussi un point « assurance et conformité ».' });
fs.writeFileSync(idxPath, JSON.stringify(idx, null, 1));
console.log('OK');
