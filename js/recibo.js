// Lê a foto do comprovante ou o print da fatura aqui mesmo no aparelho. A imagem não é enviada nem guardada em lugar nenhum.
const B = new URL('../leitor/', import.meta.url).href;
export async function lerImagem(arq, andamento) {
  const { default: T } = await import('../leitor/tesseract.esm.min.js');
  const im = new Image(), u = URL.createObjectURL(arq); await new Promise((s, n) => { im.onload = s; im.onerror = n; im.src = u; });
  const k = Math.min(2, 1500 / Math.max(im.naturalWidth, 1), 3200 / im.naturalHeight), c = document.createElement('canvas'); c.width = im.naturalWidth * k; c.height = im.naturalHeight * k;
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.filter = 'grayscale(1)'; x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
  const w = await T.createWorker('por', 1, { workerPath: B + 'worker.min.js', corePath: B, langPath: B, workerBlobURL: false, cacheMethod: 'none', logger: m => m.status === 'recognizing text' && andamento(Math.round(m.progress * 100)) });
  try { return (await w.recognize(c)).data.text; } finally { w.terminate(); }
}

// Print de fatura: lê as palavras com a posição de cada uma e monta as linhas de cima para baixo, mesmo com colunas.
function clarear(c) { const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), p = d.data; let s = 0; for (let i = 0; i < p.length; i += 4) { const g = (p[i] * 77 + p[i + 1] * 150 + p[i + 2] * 29) >> 8; p[i] = p[i + 1] = p[i + 2] = g; s += g; } if (s / (p.length / 4) < 110) for (let i = 0; i < p.length; i += 4) p[i] = p[i + 1] = p[i + 2] = 255 - p[i]; x.putImageData(d, 0, 0); } // tela escura vira clara
function filas(W) {
  const o = []; for (const w of W.slice().sort((a, b) => (a.y0 + a.y1) - (b.y0 + b.y1))) { const m = (w.y0 + w.y1) / 2, h = w.y1 - w.y0, l = o.slice(-3).find(l => Math.abs(l.m - m) < Math.max(l.h, h) * .5); if (l) { l.w.push(w); l.m = l.w.reduce((a, x) => a + (x.y0 + x.y1) / 2, 0) / l.w.length; l.h = Math.max(l.h, h); } else o.push({ m, h, w: [w] }); }
  return o.sort((a, b) => a.m - b.m);
}
export const linhasDe = W => filas(W).map(l => l.w.sort((a, b) => a.x0 - b.x0).reduce((s, w, i, A) => s + (i ? w.x0 - A[i - 1].x1 > l.h * .6 ? '  ' : ' ' : '') + w.t, '')); // dois espaços marcam um vão entre colunas
// Uma leitura só às vezes pula uma linha. Lê em três tamanhos e cada uma completa o que faltou nas anteriores.
const VAL_ = /\d[\d.]*\s?,\s?\d{2}(?!\d)/, VAL = /\d\s?,\s?\d{2}(?!\d)/, tx = l => l.w.slice().sort((a, b) => a.x0 - b.x0).map(w => w.t).join(' ');
export function juntar(A, N) {
  const a = filas(A), o = a.flatMap(l => l.w);
  for (const l of filas(N)) {
    const q = a.filter(x => Math.abs(x.m - l.m) < Math.max(x.h, l.h) * .6).sort((x, y) => Math.abs(x.m - l.m) - Math.abs(y.m - l.m))[0], novo = VAL.test(tx(l)) && !(q && VAL.test(tx(q))), bate = (w, z) => Math.min(w.x1, z.x1) - Math.max(w.x0, z.x0) > Math.min(w.x1 - w.x0, z.x1 - z.x0) * .2;
    for (const w of l.w) {
      const em = q ? q.w.filter(z => bate(w, z)) : []; if (em.length && !(novo && VAL.test(w.t))) continue; if (w.c < 50 && !VAL.test(w.t)) continue;
      for (const z of em) o.splice(o.indexOf(z), 1); if (em.length) q.w = q.w.filter(z => !em.includes(z)); o.push(w);
    }
  }
  return o;
}
// Quando as leituras discordam de um valor, fica o que apareceu em duas.
export function votar(W, V) {
  const so = t => (t.match(VAL_) || [''])[0].replace(/\D/g, '');
  for (const w of W) { const n = so(w.t); if (!n) continue; const o = V.flatMap(A => A.filter(z => so(z.t) && Math.abs(z.y0 + z.y1 - w.y0 - w.y1) < w.y1 - w.y0 && Math.min(z.x1, w.x1) > Math.max(z.x0, w.x0)).slice(0, 1)), m = o.find(z => so(z.t) !== n && o.filter(y => so(y.t) === so(z.t)).length > 1); if (m) Object.assign(w, m); }
  return W;
}
export async function lerPrints(arqs, andamento) {
  const { default: T } = await import('../leitor/tesseract.esm.min.js'), P = []; let feito = 0, tot = arqs.length * 3;
  const w = await T.createWorker('por', 1, { workerPath: B + 'worker.min.js', corePath: B, langPath: B, workerBlobURL: false, cacheMethod: 'none', logger: m => m.status === 'recognizing text' && andamento(Math.min(99, Math.round((feito + m.progress) / tot * 100))) });
  try {
    await w.setParameters({ tessedit_pageseg_mode: '11', preserve_interword_spaces: '1' });
    for (const a of arqs) {
      const im = new Image(), u = URL.createObjectURL(a); await new Promise((s, n) => { im.onload = s; im.onerror = n; im.src = u; });
      const B2 = Math.min(2, 1400 / im.naturalWidth), V = [];
      for (const k of [B2, B2 * .715, B2 * .857]) {
        const e = B2 / k, W = [], fat = [], alt = Math.round(2800 / B2), sob = Math.round(160 / B2), bo = 80 * k / B2; for (let y = 0; !y || y + sob < im.naturalHeight; y += alt - sob) fat.push(y); if (k === B2) tot += (fat.length - 1) * 3;
        for (const y of fat) {
          const h = Math.min(alt, im.naturalHeight - y), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(h * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, y, im.naturalWidth, h, 0, 0, c.width, c.height); clarear(c);
          const r = (await w.recognize(c, {}, { blocks: true, text: false })).data; feito++;
          for (const b of r.blocks || []) for (const p of b.paragraphs) for (const l of p.lines) for (const q of l.words) { const g = q.bbox; if (q.confidence < 25 || (y && g.y1 < bo) || (h === alt && y + alt < im.naturalHeight && g.y0 > c.height - bo)) continue; W.push({ t: q.text, c: q.confidence, x0: g.x0 * e, x1: g.x1 * e, y0: (g.y0 + y * k) * e, y1: (g.y1 + y * k) * e }); }
          c.width = c.height = 0; // devolve a memória do celular
        }
        V.push(W);
      }
      URL.revokeObjectURL(u); P.push(linhasDe(votar(V.reduce(juntar), V)));
    }
  } finally { w.terminate(); }
  return P;
}
