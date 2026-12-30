// Les 5 mers : e-mail de statistiques, chaque matin (Google Apps Script).
// 1. script.google.com > Nouveau projet > coller ce fichier
// 2. mettre la clé ci-dessous (la même que REPORT_KEY dans Azure ; ne jamais la publier)
// 3. choisir la fonction « installer » > Exécuter > autoriser
const CLE = 'COLLER_LA_CLE_ICI';
const ADRESSE = 'https://tsurigame.simondepussay.com/api/report';
const HEURE = 8; // heure du Japon

function installer() {
  ScriptApp.getProjectTriggers().forEach((t) => { if (t.getHandlerFunction() === 'envoyer') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('envoyer').timeBased().everyDays(1).atHour(HEURE).inTimezone('Asia/Tokyo').create();
  envoyer(); // un premier e-mail tout de suite, pour vérifier
}

function envoyer() {
  const r = UrlFetchApp.fetch(ADRESSE, { headers: { 'x-report-key': CLE }, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error('Rapport indisponible : code ' + r.getResponseCode());
  const m = message(JSON.parse(r.getContentText()));
  MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), subject: m.sujet, body: m.texte, htmlBody: m.html, name: 'Les 5 mers' });
}

function message(d) {
  const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const LANGUES = { ja: 'japonais', en: 'anglais', fr: 'français', de: 'allemand', es: 'espagnol', ko: 'coréen', zhHans: 'chinois simplifié', zhHant: 'chinois traditionnel' };
  const APPAREILS = { phone: 'téléphone', tablet: 'tablette', computer: 'ordinateur' };
  const MERS = [['ryugu', 'Ryūgū'], ['shinkai', 'Abysses'], ['sango', 'Corail'], ['kuroshio', 'Kuroshio'], ['port', 'Port']];
  const h = d.days[0], v = d.days[1], n = (x) => x || 0;
  const date = (s) => new Date(s + 'T00:00:00Z');
  const long = (s) => JOURS[date(s).getUTCDay()] + ' ' + date(s).getUTCDate() + ' ' + MOIS[date(s).getUTCMonth()];
  const ecart = n(h.visits) - n(v.visits);
  const liste = (prefixe, noms) => Object.keys(noms).map((k) => [noms[k], n(h[prefixe + k])]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]).map((x) => x[0] + ' ' + x[1]).join(', ') || 'aucun';
  const minutes = n(h.visits) ? n(h.sec) / 60 / h.visits : 0;
  const mer = MERS.find((m) => n(h['sea_' + m[0]]));
  const lignes = [
    ['Nouveaux visiteurs', n(h.new)],
    ['Revenus jouer', n(h.back)],
    ['Ont pêché au moins un poisson', n(h.fish)],
    ['Temps de jeu moyen', !minutes ? 'aucun' : minutes < 1 ? 'moins d’une minute' : Math.round(minutes) + ' min'],
    ['Nouveaux comptes (site et iPhone)', n(h.accounts) + ' (total ' + d.accounts + ')'],
    ['Langues', liste('lang_', LANGUES)],
    ['Appareils', liste('dev_', APPAREILS)],
    ['Mer la plus avancée', mer ? mer[1] : 'aucune'],
  ];
  const comparaison = ecart === 0 ? 'comme la veille' : (ecart > 0 ? '+' : '−') + Math.abs(ecart) + ' par rapport à la veille';
  const semaine = d.days.slice(0, 7).reverse(), max = Math.max(1, ...semaine.map((x) => n(x.visits)));
  const barres = semaine.map((x, i) => '<td valign="bottom" align="center" style="padding:0 3px;font-size:12px;color:#1D3A5F">' + n(x.visits)
    + '<div style="height:' + Math.max(3, Math.round(n(x.visits) / max * 70)) + 'px;background:' + (i === 6 ? '#FF7A59' : '#5BC7CD') + ';border-radius:5px 5px 0 0"></div><div style="padding-top:4px;color:#5C6F82">' + JOURS[date(x.day).getUTCDay()].slice(0, 3) + '</div></td>').join('');
  const html = '<div style="max-width:520px;margin:auto;font-family:Helvetica,Arial,sans-serif;color:#1D3A5F">'
    + '<div style="background:#2BA3AA;color:#fff;padding:18px 22px;border-radius:14px 14px 0 0"><b style="font-size:20px">Les 5 mers</b><div style="font-size:14px">Hier, ' + long(h.day) + '</div></div>'
    + '<div style="border:2px solid #2BA3AA;border-top:0;border-radius:0 0 14px 14px;padding:18px 22px">'
    + '<div style="font-size:15px">Visites</div><div style="font-size:40px;font-weight:bold;line-height:1.15">' + n(h.visits) + '</div><div style="font-size:14px;color:#5C6F82">' + comparaison + '</div>'
    + '<table width="100%" cellspacing="0" style="margin:16px 0;table-layout:fixed"><tr>' + barres + '</tr></table>'
    + '<table width="100%" cellspacing="0" style="font-size:14px">' + lignes.map((l) => '<tr><td style="padding:8px 8px 8px 0;border-top:1px solid #DDE8EC;color:#5C6F82">' + l[0] + '</td><td align="right" style="padding:8px 0;border-top:1px solid #DDE8EC;font-weight:bold">' + l[1] + '</td></tr>').join('') + '</table>'
    + '<p style="font-size:12px;color:#5C6F82;margin:14px 0 0">Totaux anonymes et approximatifs du site.</p></div></div>';
  const texte = 'Les 5 mers, hier (' + long(h.day) + ')\n\nVisites : ' + n(h.visits) + ' (' + comparaison + ')\n' + lignes.map((l) => l[0] + ' : ' + l[1]).join('\n');
  return { sujet: 'Les 5 mers : ' + n(h.visits) + (n(h.visits) > 1 ? ' visites' : ' visite') + ' hier', texte: texte, html: html };
}
