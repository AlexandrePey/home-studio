/* Home Studio · Tournage — génération du dossier par Claude (appel direct depuis le navigateur du PC)
 * La clé API est collée dans les Réglages de la page et reste dans ce navigateur (localStorage), jamais dans le dépôt.
 * Réponse imposée en JSON (sorties structurées), validée ici, avec UNE relance si elle est invalide.
 */
var CLAUDE = (function () {
  var MODELE = 'claude-sonnet-5-5', URL_API = 'https://api.anthropic.com/v1/messages';
  var VALEURS_PLAN = ['TGP', 'GP', 'PR', 'PM', 'PA', 'PE', 'PG', 'Drone', 'Insert'];
  var MOUVEMENTS = ['fixe', 'panoramique_gauche', 'panoramique_droite', 'tilt_haut', 'tilt_bas', 'travelling_gauche', 'travelling_droite',
    'travelling_avant', 'travelling_arriere', 'suivi', 'drone_orbit', 'drone_montee', 'drone_descente', 'drone_avant', 'zoom_avant', 'zoom_arriere'];
  var RATIOS = ['16:9', '9:16', '1:1'];
  var TYPES_TEXTE = ['voix_off', 'texte_ecran', 'accroche', 'accroche_variante'];
  var TYPES_SUJET = ['personne', 'mains', 'objet'];
  var EYE = (typeof EYECANDY === 'object' && EYECANDY) ? Object.keys(EYECANDY) : ['slow-motion'];

  /* ---------- prompt système ---------- */
  var PROMPT = [
    'Tu es à la fois directeur de production et chef opérateur pour SEQNCE Studio, une petite structure audiovisuelle de Provence :',
    'un seul opérateur (Alex) qui filme, fait le son, pilote le drone et monte, avec du matériel léger et des budgets de PME, d\'artisans et de commerces locaux.',
    'Tu prépares des dossiers de préproduction clairs, concrets et tournables, inspirés de la méthode des agences (brief, intention, look, scènes, liste de plans), mais à l\'échelle d\'un opérateur seul.',
    '',
    'Règles impératives :',
    '1. Réalisme : le nombre de plans doit tenir dans la durée de tournage et les contraintes indiquées (compte en moyenne 4 à 8 minutes par plan avec installation, davantage pour le drone, les ralentis ou les plans avec une personne à diriger). Pour une vidéo finale de moins de 60 s, vise 10 à 20 plans ; jamais plus de 30.',
    '2. Chaque plan sert un message clé ou une émotion précise du brief : le champ « but » le dit en quelques mots.',
    '3. N\'utilise QUE le matériel coché fourni. Ne propose ni gimbal, ni slider, ni éclairage, ni objectif qui ne figurent pas dans le matériel ; sans gimbal, préfère fixe, main portée stabilisée ou mouvements lents. Si un objectif précis n\'est pas fourni, indique une focale générique (« grand-angle », « 50 mm équivalent ») plutôt qu\'un modèle inventé.',
    '4. LUT : choisis uniquement dans la bibliothèque fournie (lut_principale et lut_alternative). Si aucune ne convient vraiment, mets « AUCUNE » et décris dans lut_a_creer la LUT à créer (intention, contraste, courbe, teintes), sans inventer de nom de fichier existant. Sinon lut_a_creer est vide.',
    '5. Formats : si plusieurs formats sont demandés (ex. 9:16 et 16:9), prévois-les tous. Indique pour chaque plan s\'il sert un format ou les deux, et cadre en pensant au recadrage vertical (sujet centré, air au-dessus de la tête pour le 9:16).',
    '6. Drone : seulement si un drone fait partie du matériel. Pense aux autorisations (zones, survol de personnes, agglomération) et mentionne-les dans la checklist.',
    '7. Son : la musique ne coupe jamais net à la fin (fondu ou fin de morceau calée). Prévois les sons d\'ambiance utiles au sound design.',
    '8. Écris en français, de façon directe et professionnelle, sans superlatifs creux. Les descriptions de plans décrivent une action précise et visible.',
    '9. Vignettes : pour chaque plan, décris un croquis de cadrage simple : ratio du cadre, sujets (type « personne », « mains » ou « objet » ; position x et y entre 0 et 1 depuis le coin haut gauche = centre du sujet, taille = hauteur du sujet rapportée à la hauteur du cadre, entre 0.05 et 1), hauteur de la ligne d\'horizon (0 à 1, ou -1 s\'il n\'y en a pas) et mouvement. Un gros plan sur des mains : un sujet « mains » de grande taille ; sur un produit ou un détail : un sujet « objet ». Un plan large : sujets petits.',
    '10. Références Eyecandy : pour chaque plan, choisis dans la liste fournie la technique visuelle la plus proche (champ eyecandy = le slug exact). Dans le look, propose 2 à 3 techniques de montage de la même liste (champ montage), chacune avec la raison concrète pour ce film.',
    '11. Réponds uniquement avec le JSON demandé, conforme au schéma, sans aucun texte autour.'
  ].join('\n');

  /* ---------- schémas JSON ---------- */
  function obj(props) { return { type: 'object', properties: props, required: Object.keys(props), additionalProperties: false }; }
  function arr(items) { return { type: 'array', items: items }; }
  var S = { type: 'string' }, N = { type: 'number' }, I = { type: 'integer' }, B = { type: 'boolean' };
  function schemaPlan() {
    return obj({
      scene: I, valeur: { type: 'string', enum: VALEURS_PLAN }, mouvement: S, materiel: S,
      format: { type: 'string', enum: ['9:16', '16:9', '1:1', 'les deux', 'tous'] },
      description: S, description_courte: S, but: S, duree_s: N, ralenti: B, cadence: S,
      eyecandy: { type: 'string', enum: EYE },
      vignette: obj({ ratio: { type: 'string', enum: RATIOS }, sujets: arr(obj({ type: { type: 'string', enum: TYPES_SUJET }, x: N, y: N, taille: N })), horizon_y: N, mouvement: { type: 'string', enum: MOUVEMENTS } })
    });
  }
  function schemas(luts) {
    var lut = { type: 'string', enum: luts.concat(['AUCUNE']) };
    return {
      brief: obj({ client: S, prestation: S, objectif: S, livrables: arr(S), formats: arr({ type: 'string', enum: RATIOS }), date: S, lieu: S, intention: S, cible: S, messages_cles: arr(S) }),
      textes: arr(obj({ scene: I, type: { type: 'string', enum: TYPES_TEXTE }, contenu: S })),
      look: obj({ lut_principale: lut, lut_alternative: lut, lut_a_creer: S, justification: S, palette: arr(obj({ nom: S, hex: S })),
                  notes_couleur: S, lumiere: S, reglages: S, musique: S, rythme: S, montage: arr(obj({ eyecandy: { type: 'string', enum: EYE }, raison: S })) }),
      scenes: arr(obj({ numero: I, titre: S, lieu: S, moment: S, intention: S, personnes: S, duree_ecran_s: N })),
      plans: arr(schemaPlan()),
      checklist_materiel: arr(obj({ categorie: S, element: S }))
    };
  }
  // 2 appels : A = brief, textes, look, scènes ; B = plans + checklist (à partir de A). Ils servent aussi à régénérer une section.
  var ETAPES = { A: ['brief', 'textes', 'look', 'scenes'], B: ['plans', 'checklist_materiel'] };

  /* ---------- appel API ---------- */
  function cle() {
    var k = (localStorage.getItem('hs.tournage.claude') || '').replace(/^"|"$/g, '');
    if (!k) throw new Error('Clé Claude absente : colle-la dans « ⚙ Claude », en haut de la fenêtre Tournage.');
    return k;
  }
  function appel(texte, schema, maxTokens) {
    var corps = {
      model: MODELE, max_tokens: maxTokens || 16000, system: PROMPT,
      output_config: { effort: 'medium', format: { type: 'json_schema', schema: schema } },
      fallbacks: 'default',
      messages: [{ role: 'user', content: texte }]
    };
    return Promise.resolve().then(function () {
      return fetch(URL_API, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': cle(), 'anthropic-version': '2026-10-21', 'anthropic-beta': 'server-side-fallback-2026-07-01',
                   'anthropic-dangerous-direct-browser-access': 'true' },
        body: JSON.stringify(corps)
      });
    }).then(function (r) {
      return r.text().then(function (t) {
        var rep = {}; try { rep = JSON.parse(t); } catch (e) { }
        if (r.status === 401) throw new Error('Clé Claude refusée : vérifie-la dans « ⚙ Claude ».');
        if (r.status === 429 || r.status === 529) throw new Error('Claude est surchargé ou la limite est atteinte : réessaie dans une minute.');
        if (r.status !== 200) throw new Error('Erreur Claude ' + r.status + ' : ' + ((rep.error && rep.error.message) || t.slice(0, 200)));
        if (rep.stop_reason === 'refusal') throw new Error('Claude a refusé cette demande. Reformule le besoin.');
        if (rep.stop_reason === 'max_tokens') throw new Error('Réponse trop longue, coupée : demande moins de plans ou une vidéo plus courte.');
        var txt = (rep.content || []).filter(function (b) { return b.type === 'text'; }).map(function (b) { return b.text; }).join('');
        return JSON.parse(txt);   // SyntaxError si invalide → relance
      });
    }, function (e) { if (e && /Clé Claude/.test(e.message)) throw e; throw new Error('Claude injoignable (connexion Internet ?)'); });
  }
  function genererValide(texte, schema, valider, maxTokens) {
    function essai(n, derniere) {
      var consigne = texte + (derniere ? '\n\nTa réponse précédente était invalide (' + derniere + '). Renvoie un JSON complet et conforme au schéma.' : '');
      return appel(consigne, schema, maxTokens).then(function (o) {
        var err = valider(o); if (!err) return o;
        if (n) throw new Error('Claude a renvoyé un dossier invalide deux fois de suite (' + err + '). Réessaie ou simplifie la demande.');
        return essai(1, err);
      }, function (e) {
        if (!(e instanceof SyntaxError)) throw e;
        if (n) throw new Error('Claude a renvoyé un dossier invalide deux fois de suite (JSON illisible). Réessaie ou simplifie la demande.');
        return essai(1, 'JSON illisible');
      });
    }
    return essai(0, '');
  }

  /* ---------- validation ---------- */
  function borne(v, a, b, d) { v = Number(v); return isNaN(v) ? d : Math.max(a, Math.min(b, v)); }
  var HEX = /^#[0-9A-Fa-f]{6}$/;
  function nettoyerPlan(p) {
    var v = p.vignette || {};
    v.sujets = (v.sujets || []).slice(0, 6).map(function (s) { return { type: TYPES_SUJET.indexOf(s.type) >= 0 ? s.type : 'personne', x: borne(s.x, 0, 1, .5), y: borne(s.y, 0, 1, .6), taille: borne(s.taille, .03, 1, .4) }; });
    v.horizon_y = borne(v.horizon_y, -1, 1, -1);
    if (RATIOS.indexOf(v.ratio) < 0) v.ratio = '16:9';
    if (MOUVEMENTS.indexOf(v.mouvement) < 0) v.mouvement = 'fixe';
    if (EYE.indexOf(p.eyecandy) < 0) p.eyecandy = '';
    p.vignette = v; p.duree_s = borne(p.duree_s, 0, 600, 3);
    return p;
  }
  function valider(o, cles, reglages) {
    if (!o || typeof o !== 'object') return 'pas un objet';
    for (var i = 0; i < cles.length; i++) if (o[cles[i]] == null) return 'section « ' + cles[i] + ' » manquante';
    if (o.look) {
      var l = o.look;
      if (l.lut_principale !== 'AUCUNE' && reglages.luts.indexOf(l.lut_principale) < 0) return 'LUT hors bibliothèque : ' + l.lut_principale;
      if (l.lut_principale === 'AUCUNE' && !String(l.lut_a_creer || '').trim()) return 'LUT à créer non décrite';
      l.palette = (l.palette || []).filter(function (c) { return HEX.test(String(c.hex || '').trim()); });
      if (l.palette.length < 3) return 'palette incomplète (codes hex attendus #RRGGBB)';
      l.montage = (l.montage || []).filter(function (m) { return EYE.indexOf(m.eyecandy) >= 0; }).slice(0, 4);
    }
    if (o.scenes && !o.scenes.length) return 'aucune scène';
    if (o.plans) {
      if (!o.plans.length) return 'aucun plan';
      if (o.plans.length > 40) return 'beaucoup trop de plans (' + o.plans.length + ')';
      o.plans.forEach(nettoyerPlan);
    }
    return '';
  }

  function texteSaisie(s, reglages) {
    s = s || {};
    return [
      'Client : ' + (s.client || '?') + (s.clientInfos ? ' (' + s.clientInfos + ')' : ''),
      'Type de prestation : ' + (s.prestation || '?'),
      'Besoin du client (en vrac) : ' + (s.besoin || ''),
      'Objectif : ' + (s.objectif || ''),
      'Lieu(x) : ' + (s.lieu || ''),
      'Date(s) et horaires de tournage : ' + (s.date || ''),
      'Durée de la vidéo finale : ' + (s.duree || ''),
      'Formats demandés : ' + ((s.formats || []).join(', ') || '16:9'),
      'Ambiance souhaitée : ' + (s.ambiance || ''),
      'Contraintes : ' + (s.contraintes || 'aucune indiquée'),
      'Matériel disponible (uniquement celui-ci) : ' + ((s.materiel || []).join(', ') || 'non précisé'),
      'Bibliothèque de LUT (uniquement celles-ci) : ' + reglages.luts.join(', '),
      'Techniques Eyecandy (slug = nom) : ' + (typeof EYECANDY === 'object' ? Object.keys(EYECANDY).map(function (k) { return k + ' = ' + EYECANDY[k]; }).join(' ; ') : '')
    ].join('\n');
  }

  /* ---------- API utilisée par la page ---------- */
  function generer(saisie, etape, contenuA, reglages) {
    var cles = ETAPES[etape], sch = schemas(reglages.luts), props = {};
    cles.forEach(function (c) { props[c] = sch[c]; });
    var texte = 'Prépare le dossier de tournage suivant.\n\n' + texteSaisie(saisie, reglages);
    if (etape === 'A') texte += '\n\nRenvoie maintenant : le brief (3 à 5 messages clés, une phrase d\'intention sur ce que la vidéo doit faire ressentir), ' +
      'les textes (voix off ou textes à l\'écran par scène si c\'est pertinent ; pour un reel ou un short : une accroche des 2 premières secondes et 2 variantes), ' +
      'le look & feel (LUT principale, alternative, 4 à 5 couleurs, lumière et moment idéal, réglages, musique, rythme, 2 à 3 techniques de montage Eyecandy) et le découpage en scènes numérotées.';
    else texte += '\n\nVoici la première partie du dossier, déjà validée :\n' + JSON.stringify(contenuA) +
      '\n\nRenvoie maintenant la liste de plans (cœur du dossier, reliés aux scènes par leur numéro, dans l\'ordre de tournage le plus logique) ' +
      'et la checklist matériel (batteries, cartes, filtres ND, micro, autorisations drone, accessoires…) déduite du matériel coché et des plans.';
    return genererValide(texte, obj(props), function (o) { return valider(o, cles, reglages); }, etape === 'A' ? 12000 : 24000);
  }
  function regenerer(saisie, contenu, section, instruction, index, reglages) {
    var sch = schemas(reglages.luts);
    var texte = 'Voici un dossier de tournage existant.\n\n' + texteSaisie(saisie, reglages) + '\n\nDossier actuel :\n' + JSON.stringify(contenu) + '\n\n';
    var consigne = instruction ? 'Consigne d\'Alex : « ' + String(instruction).slice(0, 500) + ' ».' : 'Propose une nouvelle version meilleure et différente.';
    if (section === 'plan') {
      var p = (contenu.plans || [])[index];
      if (!p) return Promise.reject(new Error('Plan introuvable.'));
      texte += 'Réécris uniquement le plan n°' + (index + 1) + ' (« ' + (p.description || '') + ' »), en gardant sa scène sauf consigne contraire. ' + consigne;
      return genererValide(texte, obj({ plan: schemaPlan() }), function (o) { if (!o.plan) return 'plan manquant'; nettoyerPlan(o.plan); return ''; }, 4000)
        .then(function (o) { return o.plan; });
    }
    if (!sch[section]) return Promise.reject(new Error('Section inconnue.'));
    texte += 'Réécris uniquement la section « ' + section + ' », cohérente avec le reste du dossier. ' + consigne;
    var props = {}; props[section] = sch[section];
    return genererValide(texte, obj(props), function (x) { return valider(x, [section], reglages); }, section === 'plans' ? 24000 : 8000)
      .then(function (o) { return o[section]; });
  }
  function tester() {
    return appel('Réponds avec {"ok": true}.', obj({ ok: B }), 300).then(function (o) { return o.ok ? 'Claude répond (' + MODELE + ').' : 'Réponse inattendue.'; });
  }

  return { generer: generer, regenerer: regenerer, tester: tester, PROMPT: PROMPT, schemas: schemas, schemaPlan: schemaPlan, obj: obj, MODELE: MODELE };
})();
