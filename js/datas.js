export const LD = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
export const SD = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const key = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const mais = (n, k = key()) => { const d = new Date(k + 'T12:00'); d.setDate(d.getDate() + n); return key(d); };
export const sem = (k = key()) => mais(-((new Date(k + 'T12:00').getDay() + 6) % 7), k); // segunda-feira da semana
export const wd = k => new Date(k + 'T12:00').getDay();
const prox = w => mais((w - wd(key()) + 7) % 7);

// Entende o que ela escreveu ou falou: dia, hora, repetição e área.
export function ler(t) {
  const s = t.toLowerCase(), ach = LD.map((x, i) => [new RegExp('(^|[^\\wà-ú])' + x + '(s|-feira|s-feiras)?(?![\\wà-ú])'), i]).filter(([r]) => r.test(s)).map(x => x[1]);
  let d = null, h = '', rep = null;
  if (/tod[oa]s?\s+(os\s+)?dias?(?![\wà-ú])/.test(s)) rep = [0, 1, 2, 3, 4, 5, 6];
  else if (/(^|\s)tod[oa]s?\s/.test(s) && ach.length) rep = ach;
  if (/depois de amanhã/.test(s)) d = mais(2); else if (/amanhã/.test(s)) d = mais(1); else if (/(^|\s)hoje(?![\wà-ú])/.test(s)) d = key(); else if (ach.length) d = prox(ach[0]);
  const m = s.match(/(?:^|\s)(?:às|as|à|a partir das)\s*(\d{1,2})(?:\s*(?:h|:)\s*(\d{2})?)?(?!\d)/) || s.match(/(?:^|\s)(\d{1,2})\s*(?:h|:)\s*(\d{2})?(?![\wà-ú]|\s+de\s)/);
  if (m && +m[1] < 24 && +(m[2] || 0) < 60) { let H = +m[1]; if (H > 0 && H < 7 && !/da manhã|madrugada/.test(s)) H += 12; h = String(H).padStart(2, '0') + ':' + (m[2] || '00'); d ||= key(); }
  if (rep) d = key();
  const a = /deus|ora[çc]ão|orar|rezar|guias?(\s|$)|terreiro|vela|espirit|medita/.test(s) ? 'esp' : /contas?(\s|$)|pagar|dinheiro|grana|boleto|cartão|banco/.test(s) ? 'fin' : /vídeo|canal|gravar|trabalh|cliente|reuni|estud|python|inglês|faculdade/.test(s) ? 'pro' : 'pes';
  let x = t;
  if (d) x = t.replace(/(depois de amanhã|amanhã|\bhoje\b|(^|\s)tod[oa]s?\s+(os\s+|as\s+)?dias?(?![\wà-ú]))/gi, ' ')
    .replace(/(^|\s)((tod[oa]s?|na|no|nesta|neste|e|as|os)\s+)*(domingo|segunda|terça|quarta|quinta|sexta|sábado)(s|-feira|s-feiras)?(?![\wà-ú])/gi, ' ')
    .replace(/(^|\s)(às|as|à|a partir das)\s*\d{1,2}(\s*(h|:)\s*(\d{2})?)?(?!\d)|(^|\s)\d{1,2}\s*(h|:)\s*(\d{2})?(?![\wà-ú]|\s+de\s)|da (manhã|tarde|noite)/gi, ' ').replace(/\s+/g, ' ').replace(/^[\s,.]+|[\s,]+$/g, '');
  return { d, h, rep, a, t: (x || t).trim().replace(/^./, c => c.toUpperCase()) };
}
