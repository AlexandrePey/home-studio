/* Home Studio · Tournage — planche de préproduction dans le hub (dialogue #dlgTour).
 * Modèles : planche, storyboard, shotlist. Génération par Claude (claude.js, clé collée ici, gardée dans ce navigateur).
 * Dossiers enregistrés dans ce navigateur (localStorage « hs.tournage.planches »). Liens Eyecandy : liens seulement.
 */
(function () {
  var CLE_DOSSIERS = 'hs.tournage.planches', CLE_REGLAGES = 'hs.tournage.reglages', CLE_CLAUDE = 'hs.tournage.claude';
  var LUTS_DEF = ['Nature_Foret', 'Nature_GoldenHour', 'Nature_CielEau', 'Facecam_TealOrange', 'Facecam_WarmFilm', 'Facecam_MoodyBlue', 'Facecam_SoftMatte', 'Facecam_Gaming'];
  var KIT_DEF = ['Sony A7 V', 'Nikon D3200', 'DJI Neo 2', 'DJI Mic Mini 2'];
  var TYPES = ['Vidéo promo', 'Reel / short', 'Événement', 'Interview / pitch', 'Photo', 'Drone', 'Mixte'];
  var FORMATS = ['9:16', '16:9', '1:1'];
  var MV = { fixe: 'FIXE', panoramique_droite: 'PANO →', panoramique_gauche: 'PANO ←', travelling_droite: 'TRAV →', travelling_gauche: 'TRAV ←', travelling_avant: 'TRAV AV', travelling_arriere: 'TRAV AR', tilt_haut: 'TILT ↑', tilt_bas: 'TILT ↓', suivi: 'SUIVI', drone_orbit: 'ORBITE', drone_montee: 'DRONE ↑', drone_descente: 'DRONE ↓', drone_avant: 'DRONE →', zoom_avant: 'ZOOM +', zoom_arriere: 'ZOOM −' };
  var TXT = { accroche: 'Accroche', accroche_variante: 'Variante', texte_ecran: 'Texte écran', voix_off: 'Voix off' };
  var SCOL = [
    { c: '#3E7C93', t: 'rgba(62,124,147,.16)', g: 'linear-gradient(180deg,#0C1622 0%,#24384A 55%,#5E6F7A 100%)' },
    { c: '#4F7A55', t: 'rgba(79,122,85,.16)', g: 'radial-gradient(ellipse at 60% 40%,#8A5A2E 0%,#3B2416 60%,#1C110A 100%)' },
    { c: '#B3241F', t: 'rgba(179,36,31,.16)', g: 'radial-gradient(ellipse at 50% 30%,#C8A27A 0%,#7A5434 60%,#3B2416 100%)' },
    { c: '#C8833A', t: 'rgba(200,131,58,.18)', g: 'radial-gradient(ellipse at 40% 50%,#F09A3E 0%,#A8461A 45%,#2A0F07 100%)' },
    { c: '#2F6F78', t: 'rgba(47,111,120,.16)', g: 'linear-gradient(180deg,#1E2E3D 0%,#3D5566 60%,#C8833A 130%)' },
    { c: '#7A4E8C', t: 'rgba(122,78,140,.16)', g: 'linear-gradient(160deg,#1B1424 0%,#4A3358 60%,#B08AC0 120%)' }
  ];
  var TPLS = [
    { id: 'planche', nom: 'Planche de préproduction', tag: 'Vidéo', ok: true, desc: 'Brief, outline par scène, plans en colonnes, look & feel et matériel sur une seule planche.',
      bl: [[3,6,18,88,'#B3241F'],[25,6,72,10,'#C2471C'],[25,20,13,40,'#B9431C'],[40,20,13,30,'#B9431C'],[55,20,13,44,'#B9431C'],[70,20,13,26,'#B9431C'],[85,20,12,36,'#B9431C'],[25,68,13,26,'#3E7C93'],[40,68,13,26,'#4F7A55'],[55,68,13,26,'#C8833A'],[70,68,13,26,'#2F6F78'],[85,68,12,26,'#3A3D44']] },
    { id: 'storyboard', nom: 'Storyboard', tag: 'Vidéo', ok: true, desc: 'Grille de cases dans l\'ordre du montage : croquis, action, texte à l\'écran, durée et mouvement.',
      bl: [[4,8,21,24,'#5E6F7A'],[28,8,21,24,'#8A5A2E'],[52,8,21,24,'#C8833A'],[76,8,21,24,'#A8461A'],[4,36,21,8,'#3A3D44'],[28,36,21,8,'#3A3D44'],[52,36,21,8,'#3A3D44'],[76,36,21,8,'#3A3D44'],[4,52,21,24,'#7A5434'],[28,52,21,24,'#3D5566'],[52,52,21,24,'#E07B2E'],[76,52,21,24,'#24384A'],[4,80,21,8,'#3A3D44'],[28,80,21,8,'#3A3D44'],[52,80,21,8,'#3A3D44'],[76,80,21,8,'#3A3D44']] },
    { id: 'shotlist', nom: 'Shotlist', tag: 'Vidéo', ok: true, desc: 'La liste des plans en tableau : valeur, mouvement, matériel, cadence, durée et objectif de chaque plan.',
      bl: [[4,8,92,9,'#C2471C'],[4,21,12,11,'#8A5A2E'],[18,23,78,7,'#3A3D44'],[4,36,12,11,'#5E6F7A'],[18,38,78,7,'#3A3D44'],[4,51,12,11,'#C8833A'],[18,53,78,7,'#3A3D44'],[4,66,12,11,'#A8461A'],[18,68,78,7,'#3A3D44'],[4,81,12,11,'#3D5566'],[18,83,78,7,'#3A3D44']] },
    { id: 'mood', nom: 'Moodboard', tag: 'Vidéo · Photo', desc: 'Références d\'images, palette, LUT, lumière et ton, groupés par zone.',
      bl: [[4,8,30,40,'#7A5434'],[36,8,18,19,'#C8833A'],[36,29,18,19,'#3D5566'],[56,8,40,40,'#24384A'],[4,52,14,14,'#3B2416'],[20,52,14,14,'#C8833A'],[36,52,14,14,'#EBD3A8'],[4,70,46,22,'#3A3D44'],[56,52,40,40,'#A8461A']] },
    { id: 'photo', nom: 'Plan de shooting photo', tag: 'Photo', desc: 'Brief, inspirations, déroulé heure par heure, poses et sélection finale.',
      bl: [[4,8,26,84,'#8E1B1B'],[34,8,62,10,'#3A3D44'],[34,22,14,30,'#C8A27A'],[50,22,14,30,'#7A5434'],[66,22,14,30,'#EBD3A8'],[82,22,14,30,'#5E6F7A'],[34,58,62,8,'#C2471C'],[34,70,62,8,'#C2471C'],[34,82,62,8,'#C2471C']] },
    { id: 'scout', nom: 'Repérage de lieu', tag: 'Vidéo · Drone', desc: 'Photos de repérage, accès, lumière selon l\'heure, zone de vol et autorisations.',
      bl: [[4,8,44,48,'#3E7C93'],[52,8,21,23,'#4F7A55'],[75,8,21,23,'#5E6F7A'],[52,33,44,23,'#24384A'],[4,62,29,30,'#3A3D44'],[36,62,29,30,'#3A3D44'],[68,62,28,30,'#2F6F78']] },
    { id: 'brief', nom: 'Brief client', tag: 'Vidéo · Photo', desc: 'Objectif, cible, message clé, livrables, canaux et planning, à valider avec le client.',
      bl: [[4,8,92,14,'#B3241F'],[4,26,44,30,'#3A3D44'],[52,26,44,30,'#3A3D44'],[4,60,28,32,'#C2471C'],[36,60,28,32,'#C2471C'],[68,60,28,32,'#C2471C']] },
    { id: 'call', nom: 'Feuille de service', tag: 'Tournage', desc: 'Horaires, adresse, contacts, météo et vent, matériel : tout le jour J sur une page.',
      bl: [[4,8,92,12,'#2F6F78'],[4,24,30,68,'#3A3D44'],[38,24,58,20,'#C8833A'],[38,48,58,20,'#3A3D44'],[38,72,58,20,'#3A3D44']] }
  ];

  var T = { vue: 'dossier', modele: 'planche', cur: null, form: null, busy: false, prog: '', err: '', reglages: false, info: '', prospects: [] };

  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lire(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function ecrire(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { T.err = 'Stockage du navigateur plein : supprime d\'anciens dossiers.'; return false; } }
  function dossiers() { return lire(CLE_DOSSIERS, []); }
  function reglages() { var r = lire(CLE_REGLAGES, {}); return { luts: (r.luts && r.luts.length) ? r.luts : LUTS_DEF, materiel: (r.materiel && r.materiel.length) ? r.materiel : KIT_DEF }; }
  function courant() { var l = dossiers().concat([TOURNAGE_EXEMPLE]); return l.filter(function (d) { return d.Id === T.cur; })[0] || l[0] || TOURNAGE_EXEMPLE; }
  function majDossier(d) { if (d.Exemple) { TOURNAGE_EXEMPLE.Coches = d.Coches; return; } var l = dossiers().map(function (x) { return x.Id === d.Id ? d : x; }); ecrire(CLE_DOSSIERS, l); }
  function eyeUrl(slug) { return 'https://eyecannndy.com/technique/' + encodeURIComponent(slug); }
  function eyeNom(slug) { return (typeof EYECANDY === 'object' && EYECANDY[slug]) || slug; }
  function eyeLien(slug) { return slug ? '<a class="pl-eye" href="' + eyeUrl(slug) + '" target="_blank" rel="noopener" title="' + E(eyeUrl(slug)) + '">▶ GIF Eyecandy · ' + E(eyeNom(slug)) + ' ↗</a>' : ''; }

  /* ---------- croquis ---------- */
  function croquis(p, largeur) {
    var v = p.vignette || {}, r = v.ratio || '16:9', vert = r === '9:16', carre = r === '1:1';
    var H = vert ? 177.8 : (carre ? 100 : 62.5);
    var w = largeur || (vert ? '58%' : (carre ? '80%' : '100%')), ar = vert ? '9 / 16' : (carre ? '1 / 1' : '16 / 10');
    var h = '';
    if (v.horizon_y >= 0) h += '<span class="pl-hz" style="top:' + Math.round(v.horizon_y * 100) + '%"></span>';
    (v.sujets || []).forEach(function (s) {
      var k = (s.type || 'personne').charAt(0), t = s.taille || .4;
      var hh = k === 'p' ? t * H * .95 : k === 'o' ? t * H * .42 : t * H * .5;
      var ww = k === 'p' ? hh * .62 : k === 'o' ? Math.min(hh * 1.9, 30) : hh * 1.3;
      var c = k === 'p' ? '<i class="hd"></i><i class="bd"></i>' : k === 'o' ? '<i class="ob"></i><i class="ob2"></i>' : '<i class="ml"></i><i class="mr"></i>';
      h += '<span class="sk" style="left:' + Math.round(s.x * 100) + '%;top:' + Math.round(s.y * 100) + '%;width:' + ww.toFixed(1) + 'cqw;height:' + hh.toFixed(1) + 'cqw">' + c + '</span>';
    });
    return { w: w, ar: ar, html: h };
  }
  function vignette(d, p, i, sc, opts) {
    opts = opts || {}; var c = croquis(p, opts.largeur), on = !!(d.Coches || {})[i];
    return '<button type="button" class="pl-thumb' + (on ? ' on' : '') + '" data-coche="' + i + '" aria-pressed="' + on + '" aria-label="Plan ' + (i + 1) + ' : ' + E(p.description_courte) + '" style="width:' + c.w + ';aspect-ratio:' + c.ar + ';background:' + sc.g + '">' + c.html +
      '<span class="pl-badge" style="left:4px;top:4px">' + E(p.valeur) + '</span><span class="pl-badge mv" style="right:4px;bottom:4px">' + E(MV[(p.vignette || {}).mouvement] || 'FIXE') + '</span><span class="pl-tick">✓</span></button>';
  }

  /* ---------- vues ---------- */
  function scIndex(C, n) { var i = (C.scenes || []).map(function (s) { return s.numero; }).indexOf(n); return Math.max(0, i) % SCOL.length; }
  function entete(d) {
    var C = d.Contenu, b = C.brief || {}, n = (C.plans || []).length, f = Object.keys(d.Coches || {}).length;
    return '<header class="pl-head"><div><span class="pl-lbl">Dossier de tournage · ' + (d.Exemple ? 'exemple' : 'généré par Claude le ' + E(d.Cree)) + '</span>' +
      '<h3 class="pl-titre">' + E((b.client || d.Nom) + (b.prestation ? ' — ' + b.prestation : '')) + '</h3>' +
      '<span class="pl-sous">' + E([b.lieu, b.date].filter(Boolean).join(' · ')) + '</span></div>' +
      '<div class="pl-cpt"><span>' + f + '/' + n + ' <small>plans tournés</small></span><i><b style="width:' + Math.round(f / Math.max(1, n) * 100) + '%"></b></i></div></header>';
  }
  function vPlanche(d) {
    var C = d.Contenu, b = C.brief || {}, l = C.look || {}, sc = C.scenes || [], cols = Math.min(6, Math.max(1, sc.length));
    var brief = [['Objectif', b.objectif], ['Cible', b.cible], ['Intention', b.intention]].concat((b.messages_cles || []).map(function (m, i) { return ['Message ' + (i + 1), m]; }))
      .concat([['Livrables', (b.livrables || []).join(' · ')]]).filter(function (x) { return x[1]; });
    var h = '<div class="pl-row1"><div class="pl-col"><span class="pl-colhead" style="background:#B3241F">Brief</span>' +
      brief.map(function (x) { return '<div class="pl-card" style="background:' + (/^Message/.test(x[0]) ? '#6E1414' : x[0] === 'Livrables' ? '#4A0F12' : '#8E1B1B') + '"><span class="pl-lbl">' + E(x[0]) + '</span><span>' + E(x[1]) + '</span></div>'; }).join('') + '</div>';
    var dur = sc.reduce(function (a, s) { return a + (Number(s.duree_ecran_s) || 0); }, 0);
    h += '<div class="pl-col"><span class="pl-colhead" style="background:#C2471C;text-align:center">Outline · ' + sc.length + ' scènes' + (dur ? ' · ' + Math.round(dur) + ' s' : '') + '</span><div class="pl-grid" style="grid-template-columns:repeat(' + cols + ',minmax(0,1fr))">';
    sc.forEach(function (s) {
      h += '<div class="pl-col"><div class="pl-card" style="background:#8E2F12"><span class="pl-lbl">SC ' + s.numero + (s.duree_ecran_s ? ' · ' + s.duree_ecran_s + ' s' : '') + (s.moment ? ' · ' + E(s.moment) : '') + '</span><b>' + E(s.titre) + '</b><span class="pl-dim">' + E(s.lieu) + '</span></div>';
      (C.textes || []).filter(function (t) { return t.scene === s.numero; }).forEach(function (t) { h += '<div class="pl-card" style="background:#B9431C"><span class="pl-lbl">' + E(TXT[t.type] || t.type) + '</span><span>' + E(t.contenu) + '</span></div>'; });
      if (s.intention) h += '<div class="pl-card pl-int"><span class="pl-lbl">Intention</span><span>' + E(s.intention) + '</span></div>';
      h += '</div>';
    });
    h += '</div></div></div>';
    h += '<div class="pl-row2"><div class="pl-col"><span class="pl-lbl pl-pill">Liste des plans · ' + (C.plans || []).length + ' · clique un plan quand il est tourné</span><div class="pl-grid" style="grid-template-columns:repeat(' + cols + ',minmax(0,1fr));align-items:start">';
    sc.forEach(function (s) {
      var k = SCOL[scIndex(C, s.numero)], pl = [];
      (C.plans || []).forEach(function (p, i) { if (p.scene === s.numero) pl.push([p, i]); });
      h += '<div class="pl-scol" style="background:' + k.t + ';border-top-color:' + k.c + '"><span class="pl-lbl" style="color:#fff">SC ' + s.numero + ' · ' + pl.length + ' plans</span>';
      pl.forEach(function (x) { var p = x[0], i = x[1], on = !!(d.Coches || {})[i];
        h += '<div class="pl-shot' + (on ? ' on' : '') + '">' + vignette(d, p, i, k) + '<span class="pl-cap"><b>P' + (i + 1) + '</b> ' + E(p.description_courte) + '</span>' + eyeLien(p.eyecandy) + '</div>'; });
      h += '</div>';
    });
    h += '</div></div><div class="pl-col"><span class="pl-colhead" style="background:#3A3D44">Look &amp; feel</span><div class="pl-pal">' +
      (l.palette || []).map(function (c) { return '<span><i style="background:' + E(c.hex) + '"></i><small>' + E(c.hex) + '</small></span>'; }).join('') + '</div>' +
      '<div class="pl-card pl-gris"><span class="pl-lbl">LUT principale</span><b>' + E(l.lut_principale) + '</b><span class="pl-lbl">Alternative</span><span>' + E(l.lut_alternative || '—') + '</span>' + (l.lut_a_creer ? '<span class="pl-lbl">LUT à créer</span><span>' + E(l.lut_a_creer) + '</span>' : '') + '</div>' +
      (l.lumiere ? '<div class="pl-card pl-gris"><span class="pl-lbl">Lumière</span><span>' + E(l.lumiere) + '</span></div>' : '') +
      (l.reglages ? '<div class="pl-card pl-gris"><span class="pl-lbl">Réglages</span><span>' + E(l.reglages) + '</span></div>' : '') +
      ((l.musique || l.rythme) ? '<div class="pl-card pl-gris"><span class="pl-lbl">Musique · rythme</span><span>' + E([l.musique, l.rythme].filter(Boolean).join(' ')) + '</span></div>' : '') +
      ((l.montage || []).length ? '<div class="pl-card pl-gris"><span class="pl-lbl">Montage · inspirations Eyecandy</span>' + l.montage.map(function (m) { return eyeLien(m.eyecandy) + '<span class="pl-dim">' + E(m.raison) + '</span>'; }).join('') + '</div>' : '') +
      '<span class="pl-colhead" style="background:#2F6F78">Matériel</span>' +
      (C.checklist_materiel || []).map(function (m) { return '<div class="pl-card" style="background:rgba(47,111,120,.35)"><span class="pl-lbl">' + E(m.categorie) + '</span><span>' + E(m.element) + '</span></div>'; }).join('') +
      '</div></div>';
    return h;
  }
  function texteDuPlan(C, p) {
    var memes = (C.plans || []).filter(function (x) { return x.scene === p.scene; }), t = (C.textes || []).filter(function (x) { return x.scene === p.scene; });
    var j = memes.indexOf(p); return t[j] ? t[j].contenu : '—';
  }
  function vStoryboard(d) {
    var C = d.Contenu;
    return '<div class="pl-sb">' + (C.plans || []).map(function (p, i) {
      var k = SCOL[scIndex(C, p.scene)], on = !!(d.Coches || {})[i], r = (p.vignette || {}).ratio;
      return '<div class="pl-sbc' + (on ? ' on' : '') + '" style="border-top-color:' + k.c + '"><div class="pl-sbh"><span class="pl-lbl" style="color:#fff">P' + (i + 1) + ' · SC ' + p.scene + '</span><span class="pl-lbl">' + E(p.duree_s) + ' s · ' + E(r) + '</span></div>' +
        vignette(d, p, i, k, { largeur: r === '9:16' ? '36%' : (r === '1:1' ? '60%' : '100%') }) + '<b>' + E(p.description_courte) + '</b><span class="pl-dim">' + E(p.description) + '</span>' +
        '<span class="pl-card" style="background:#B9431C"><span class="pl-lbl">Texte à l\'écran</span>' + E(texteDuPlan(C, p)) + '</span><span class="pl-lbl">' + E(p.mouvement) + ' · ' + (p.ralenti ? 'Ralenti ' + E(p.cadence) : 'Vitesse normale') + '</span>' + eyeLien(p.eyecandy) + '</div>';
    }).join('') + '</div>';
  }
  function vShotlist(d) {
    var C = d.Contenu, sc = {}; (C.scenes || []).forEach(function (s) { sc[s.numero] = s.titre; });
    var h = '<div class="pl-sl"><div class="pl-slr pl-slh"><span>Fait</span><span>Plan</span><span>Croquis</span><span>Scène · valeur</span><span>Description</span><span>Mouvement · cadence</span><span>Matériel</span><span>Durée</span><span>Objectif</span></div>';
    (C.plans || []).forEach(function (p, i) {
      var k = SCOL[scIndex(C, p.scene)], on = !!(d.Coches || {})[i], c = croquis(p, '78px');
      h += '<div class="pl-slr' + (on ? ' on' : '') + '" style="border-left-color:' + k.c + '"><button type="button" class="pl-box" data-coche="' + i + '" aria-pressed="' + on + '" aria-label="Plan ' + (i + 1) + ' tourné">' + (on ? '✓' : '') + '</button>' +
        '<b class="pl-mono">P' + (i + 1) + '</b><span class="pl-thumb pl-mini" style="width:78px;aspect-ratio:16 / 10;background:' + k.g + '">' + croquis(Object.assign({}, p, { vignette: Object.assign({}, p.vignette, { ratio: '16:9' }) }), '78px').html + '<span class="pl-badge" style="left:3px;top:3px">' + E(p.valeur) + '</span></span>' +
        '<span>SC ' + p.scene + ' · ' + E(sc[p.scene] || '') + '<br><b>' + E(p.valeur) + '</b> · ' + E((p.vignette || {}).ratio) + '</span>' +
        '<span><b>' + E(p.description_courte) + '</b><br><span class="pl-dim">' + E(p.description) + '</span></span>' +
        '<span>' + E(p.mouvement) + '<br><span class="pl-dim">' + (p.ralenti ? 'Ralenti ' + E(p.cadence) : 'Vitesse normale') + '</span></span>' +
        '<span>' + E(p.materiel) + '</span><span class="pl-mono">' + E(p.duree_s) + ' s</span><span>' + E(p.but) + eyeLien(p.eyecandy) + '</span></div>';
    });
    return h + '</div>';
  }
  function vModeles() {
    return '<div class="pl-head"><div><span class="pl-lbl">Choisis un modèle · Claude le remplit à partir de ton brief</span><h3 class="pl-titre">Modèles de dossier</h3></div></div><div class="pl-tpls">' + TPLS.map(function (t) {
      var on = t.id === T.modele;
      return '<div class="pl-tpl' + (on ? ' on' : '') + '"><div class="pl-tplv" aria-hidden="true">' + t.bl.map(function (b) { return '<i style="left:' + b[0] + '%;top:' + b[1] + '%;width:' + b[2] + '%;height:' + b[3] + '%;background:' + b[4] + '"></i>'; }).join('') + '</div>' +
        '<div class="pl-tplt"><b>' + E(t.nom) + '</b><span class="pl-lbl pl-tag">' + E(t.tag) + '</span></div><span class="pl-dim">' + E(t.desc) + '</span>' +
        '<button type="button" class="pl-btn' + (t.ok ? ' pl-on' : '') + '" data-modele="' + t.id + '"' + (t.ok ? '' : ' disabled') + '>' + (t.ok ? (on ? 'Ouvert' : 'Utiliser ce modèle') : 'Bientôt') + '</button></div>';
    }).join('') + '</div>';
  }
  function vForm() {
    var f = T.form, r = reglages();
    function chips(nom, liste, multi) {
      return '<div class="pl-chips">' + liste.map(function (x) { var on = multi ? f[nom].indexOf(x) >= 0 : f[nom] === x;
        return '<button type="button" class="pl-chip' + (on ? ' on' : '') + '" data-chip="' + nom + '" data-val="' + E(x) + '" aria-pressed="' + on + '">' + (multi && on && nom === 'materiel' ? '✓ ' : '') + E(x) + '</button>'; }).join('') + '</div>';
    }
    function champ(nom, label, ph, large) { return '<label class="pl-fld"' + (large ? ' style="grid-column:1/-1"' : '') + '><span class="pl-lbl">' + label + '</span>' + (large ? '<textarea name="' + nom + '" rows="4" placeholder="' + E(ph) + '">' + E(f[nom]) + '</textarea>' : '<input name="' + nom + '" type="text" value="' + E(f[nom]) + '" placeholder="' + E(ph) + '"' + (nom === 'client' ? ' list="plProspects"' : '') + '>') + '</label>'; }
    return '<div class="pl-head"><div><span class="pl-lbl">Nouveau dossier · Claude remplit la planche</span><h3 class="pl-titre">Explique ton tournage</h3></div><button type="button" class="pl-btn" data-act="annuler">Annuler</button></div>' +
      '<datalist id="plProspects">' + T.prospects.map(function (p) { return '<option value="' + E(p) + '"></option>'; }).join('') + '</datalist>' +
      '<div class="pl-fgrid">' + champ('besoin', 'Ce que tu veux montrer, en quelques phrases', 'Ex. reel 45 s + version 16:9 : mettre en avant le pain au levain et l\'artisan, tournage à l\'aube.', true) +
      champ('client', 'Client', 'Nom du client (liste de tes prospects)') + champ('lieu', 'Lieu', 'Ville, lieu précis') + champ('date', 'Date et horaire', 'Ex. 18 déc., 5 h 30 – 7 h 30') +
      champ('duree', 'Durée finale', 'Ex. 45 s') + champ('ambiance', 'Ambiance', 'Ex. chaleureux, authentique, film') + champ('contraintes', 'Contraintes', 'Ex. 2 h sur place, pas de drone en ville') +
      '<div class="pl-fld" style="grid-column:1/-1"><span class="pl-lbl">Prestation</span>' + chips('prestation', TYPES, false) + '</div>' +
      '<div class="pl-fld"><span class="pl-lbl">Formats</span>' + chips('formats', FORMATS, true) + '</div>' +
      '<div class="pl-fld" style="grid-column:span 2"><span class="pl-lbl">Matériel emporté</span>' + chips('materiel', r.materiel, true) + '</div></div>' +
      '<div class="pl-go">' + (T.busy ? '<span class="pl-spin" aria-hidden="true"></span><span role="status">' + E(T.prog) + '</span>' : '<button type="button" class="pl-btn pl-on pl-big" data-act="generer">Générer le dossier avec Claude</button>') +
      (T.err ? '<span role="alert" class="pl-err">' + E(T.err) + '</span>' : '') + '</div>' +
      '<p class="pl-note">Claude (' + E(CLAUDE.MODELE) + ') n\'utilise que tes LUT et le matériel coché, et choisit une référence Eyecandy par plan. Le dossier reste enregistré dans ce navigateur.</p>';
  }
  function vReglages() {
    var k = (localStorage.getItem(CLE_CLAUDE) || '').replace(/^"|"$/g, ''), r = reglages();
    return '<div class="pl-head"><div><span class="pl-lbl">Réglages du générateur</span><h3 class="pl-titre">Clé Claude et bibliothèques</h3></div><button type="button" class="pl-btn" data-act="fermerReg">Terminé</button></div><div class="pl-fgrid">' +
      '<label class="pl-fld" style="grid-column:1/-1"><span class="pl-lbl">Clé API Claude (crée-la sur console.anthropic.com › API Keys) · gardée seulement dans ce navigateur</span><input id="plCle" type="password" autocomplete="off" value="' + E(k) + '" placeholder="sk-ant-…"></label>' +
      '<label class="pl-fld"><span class="pl-lbl">LUT (une par ligne)</span><textarea id="plLuts" rows="8">' + E(r.luts.join('\n')) + '</textarea></label>' +
      '<label class="pl-fld"><span class="pl-lbl">Matériel (un par ligne)</span><textarea id="plKit" rows="8">' + E(r.materiel.join('\n')) + '</textarea></label></div>' +
      '<div class="pl-go"><button type="button" class="pl-btn pl-on" data-act="enregReg">Enregistrer</button><button type="button" class="pl-btn" data-act="tester">Tester la connexion à Claude</button>' + (T.info ? '<span role="status">' + E(T.info) + '</span>' : '') + (T.err ? '<span role="alert" class="pl-err">' + E(T.err) + '</span>' : '') + '</div>';
  }

  function rendre() {
    var el = document.getElementById('tourBody'); if (!el) return;
    var l = dossiers(), d = courant();
    var opts = l.concat([TOURNAGE_EXEMPLE]).map(function (x) { return '<option value="' + E(x.Id) + '"' + (x.Id === d.Id ? ' selected' : '') + '>' + E(x.Nom) + '</option>'; }).join('');
    var tpl = TPLS.filter(function (t) { return t.id === T.modele; })[0];
    document.getElementById('tourBar').innerHTML =
      '<div class="pl-tabs" role="tablist">' + [['dossier', 'Dossier de tournage'], ['modeles', 'Modèles']].map(function (x) { var on = T.vue === x[0] && !T.form && !T.reglages; return '<button type="button" role="tab" class="pl-tab' + (on ? ' on' : '') + '" aria-selected="' + on + '" data-vue="' + x[0] + '">' + x[1] + '</button>'; }).join('') +
      '<button type="button" class="pl-tab" data-act="checklist">☑ Check-list</button></div>' +
      '<div class="pl-tools"><label class="pl-sel"><span class="pl-lbl">Dossier</span><select id="plDossier">' + opts + '</select></label>' +
      '<button type="button" class="pl-btn" data-vue="modeles">Modèle : ' + E(tpl.nom) + ' ▾</button>' + (d.Exemple ? '' : '<button type="button" class="pl-btn" data-act="supprimer" title="Supprimer ce dossier">🗑</button>') +
      '<button type="button" class="pl-btn" data-act="reglages" title="Clé Claude, LUT et matériel">⚙ Claude</button><button type="button" class="pl-btn pl-on" data-act="nouveau">+ Nouveau dossier</button></div>';
    var h;
    if (T.reglages) h = vReglages();
    else if (T.form) h = vForm();
    else if (T.vue === 'modeles') h = vModeles();
    else h = entete(d) + (T.modele === 'storyboard' ? vStoryboard(d) : T.modele === 'shotlist' ? vShotlist(d) : vPlanche(d));
    var gh = T.reglages ? 'CLAUDE' : T.form ? 'BRIEF' : T.vue === 'modeles' ? 'MODÈLES' : T.modele === 'storyboard' ? 'STORYBOARD' : T.modele === 'shotlist' ? 'SHOTLIST' : 'OUTLINE';
    el.innerHTML = '<span class="pl-ghost" aria-hidden="true">' + gh + '</span>' + h;
  }

  function nouveauForm() {
    var r = reglages(), dflt = r.materiel.filter(function (m) { return /A7|Neo|Mic/.test(m); });
    T.form = { besoin: '', client: '', lieu: '', date: '', duree: '', ambiance: '', contraintes: '', prestation: 'Vidéo promo', formats: ['9:16'], materiel: dflt.length ? dflt : r.materiel.slice() };
    try { var sh = window.TOURNAGE_PROCHAIN && window.TOURNAGE_PROCHAIN(); if (sh) { T.form.date = sh.date || ''; if (sh.titre) T.form.besoin = 'Tournage « ' + sh.titre + ' » : '; } } catch (e) { }
    T.err = ''; T.info = '';
    if (!T.prospects.length && typeof epCall === 'function') {
      Promise.resolve().then(function () { return epCall('getData'); }).then(function (D) {
        T.prospects = ((D && D.prospects) || []).map(function (p) { return (p.Entreprise || '').trim(); }).filter(Boolean).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort();
        if (T.form) rendre();
      }).catch(function () { });
    }
  }
  function generer() {
    if (T.busy) return;
    var f = T.form, r = reglages();
    if (!f.besoin.trim() && !f.client.trim()) { T.err = 'Décris au moins ce que tu veux montrer, ou le client.'; rendre(); return; }
    var saisie = { client: f.client, prestation: f.prestation, besoin: f.besoin, objectif: '', lieu: f.lieu, date: f.date, duree: f.duree, formats: f.formats, ambiance: f.ambiance, contraintes: f.contraintes, materiel: f.materiel };
    T.busy = true; T.err = ''; T.prog = 'Étape 1/2 · Claude écrit le brief, les textes, le look et les scènes… (30 s à 1 min)'; rendre();
    var A;
    CLAUDE.generer(saisie, 'A', null, r).then(function (a) {
      A = a; T.prog = 'Étape 2/2 · Claude découpe les plans et prépare le matériel… (30 s à 1 min 30)'; rendre();
      return CLAUDE.generer(saisie, 'B', A, r);
    }).then(function (B) {
      var d = { Id: 'd' + Date.now(), Nom: (f.client || (A.brief && A.brief.client) || 'Dossier') + ' · ' + new Date().toLocaleDateString('fr-FR'), Cree: new Date().toLocaleDateString('fr-FR'), Saisie: saisie,
        Contenu: { brief: A.brief, textes: A.textes, look: A.look, scenes: A.scenes, plans: B.plans, checklist_materiel: B.checklist_materiel }, Coches: {} };
      var l = [d].concat(dossiers());
      if (ecrire(CLE_DOSSIERS, l)) { T.cur = d.Id; T.form = null; T.vue = 'dossier'; T.modele = 'planche'; }
      T.busy = false; rendre();
    }).catch(function (e) { T.busy = false; T.err = 'La génération a échoué : ' + ((e && e.message) || e); rendre(); });
  }

  function clic(ev) {
    var b = ev.target.closest('[data-coche],[data-vue],[data-modele],[data-act],[data-chip]'); if (!b) return;
    if (b.hasAttribute('data-coche')) { var d = courant(), i = b.getAttribute('data-coche'); d.Coches = d.Coches || {}; if (d.Coches[i]) delete d.Coches[i]; else d.Coches[i] = 1; majDossier(d); rendre(); return; }
    if (b.hasAttribute('data-vue')) { T.vue = b.getAttribute('data-vue'); T.form = null; T.reglages = false; rendre(); return; }
    if (b.hasAttribute('data-modele')) { T.modele = b.getAttribute('data-modele'); T.vue = 'dossier'; rendre(); return; }
    if (b.hasAttribute('data-chip')) { var n = b.getAttribute('data-chip'), v = b.getAttribute('data-val'), f = T.form;
      if (n === 'prestation') f.prestation = v; else { var k = f[n].indexOf(v); if (k >= 0) f[n].splice(k, 1); else f[n].push(v); } rendre(); return; }
    var a = b.getAttribute('data-act');
    if (a === 'nouveau') { T.reglages = false; nouveauForm(); rendre(); }
    else if (a === 'annuler') { if (!T.busy) { T.form = null; rendre(); } }
    else if (a === 'generer') generer();
    else if (a === 'supprimer') { var dd = courant(); if (!dd.Exemple && confirmerSuppr(dd)) { ecrire(CLE_DOSSIERS, dossiers().filter(function (x) { return x.Id !== dd.Id; })); T.cur = null; rendre(); } }
    else if (a === 'reglages') { T.reglages = true; T.err = ''; T.info = ''; rendre(); }
    else if (a === 'fermerReg') { T.reglages = false; T.err = ''; T.info = ''; rendre(); }
    else if (a === 'enregReg') { enregReg(); T.info = 'Enregistré.'; rendre(); }
    else if (a === 'tester') { enregReg(); T.info = 'Test en cours…'; T.err = ''; rendre(); CLAUDE.tester().then(function (m) { T.info = '✓ ' + m; rendre(); }).catch(function (e) { T.info = ''; T.err = e.message || String(e); rendre(); }); }
    else if (a === 'checklist') { var dlg = document.getElementById('dlgShoot'); if (dlg) { document.getElementById('dlgTour').close(); if (typeof ckRender === 'function') ckRender(); dlg.showModal(); } }
  }
  function confirmerSuppr(d) { return window.confirm('Supprimer le dossier « ' + d.Nom + ' » de ce navigateur ?'); }
  function enregReg() {
    var k = (document.getElementById('plCle') || {}).value || '';
    if (k.trim()) localStorage.setItem(CLE_CLAUDE, k.trim()); else localStorage.removeItem(CLE_CLAUDE);
    var lig = function (id) { return ((document.getElementById(id) || {}).value || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); };
    ecrire(CLE_REGLAGES, { luts: lig('plLuts'), materiel: lig('plKit') });
  }
  function saisie(ev) { var t = ev.target; if (T.form && t.name && T.form.hasOwnProperty(t.name)) T.form[t.name] = t.value; }

  window.ouvrirTournage = function () {
    var dlg = document.getElementById('dlgTour'); if (!dlg) return;
    rendre(); if (!dlg.open) dlg.showModal();
  };
  document.addEventListener('DOMContentLoaded', function () {
    var dlg = document.getElementById('dlgTour'); if (!dlg) return;
    dlg.addEventListener('click', clic);
    dlg.addEventListener('input', saisie);
    dlg.addEventListener('change', function (ev) { if (ev.target.id === 'plDossier') { T.cur = ev.target.value; T.form = null; T.vue = 'dossier'; rendre(); } });
  });
})();
