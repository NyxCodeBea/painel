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
export function linhasDe(W) {
  const o = []; for (const w of W.slice().sort((a, b) => (a.y0 + a.y1) - (b.y0 + b.y1))) { const m = (w.y0 + w.y1) / 2, h = w.y1 - w.y0, l = o.slice(-3).find(l => Math.abs(l.m - m) < Math.max(l.h, h) * .5); if (l) { l.w.push(w); l.m = l.w.reduce((a, x) => a + (x.y0 + x.y1) / 2, 0) / l.w.length; l.h = Math.max(l.h, h); } else o.push({ m, h, w: [w] }); }
  return o.sort((a, b) => a.m - b.m).map(l => l.w.sort((a, b) => a.x0 - b.x0).reduce((s, w, i, A) => s + (i ? w.x0 - A[i - 1].x1 > l.h * .6 ? '  ' : ' ' : '') + w.t, '')); // dois espaços marcam um vão entre colunas
}
export async function lerPrints(arqs, andamento) {
  const { default: T } = await import('../leitor/tesseract.esm.min.js'), P = []; let feito = 0, tot = arqs.length;
  const w = await T.createWorker('por', 1, { workerPath: B + 'worker.min.js', corePath: B, langPath: B, workerBlobURL: false, cacheMethod: 'none', logger: m => m.status === 'recognizing text' && andamento(Math.min(99, Math.round((feito + m.progress) / tot * 100))) });
  try {
    await w.setParameters({ tessedit_pageseg_mode: '11', preserve_interword_spaces: '1' });
    for (const a of arqs) {
      const im = new Image(), u = URL.createObjectURL(a); await new Promise((s, n) => { im.onload = s; im.onerror = n; im.src = u; });
      const k = Math.min(2, 1400 / im.naturalWidth), alt = Math.round(2800 / k), pula = alt - Math.round(160 / k), W = [], fat = []; for (let y = 0; !y || y + Math.round(160 / k) < im.naturalHeight; y += pula) fat.push(y); tot += fat.length - 1;
      for (const y of fat) {
        const h = Math.min(alt, im.naturalHeight - y), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(h * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, y, im.naturalWidth, h, 0, 0, c.width, c.height); clarear(c);
        const r = (await w.recognize(c, {}, { blocks: true, text: false })).data; feito++;
        for (const b of r.blocks || []) for (const p of b.paragraphs) for (const l of p.lines) for (const q of l.words) { const z = { t: q.text, x0: q.bbox.x0, x1: q.bbox.x1, y0: q.bbox.y0 + y * k, y1: q.bbox.y1 + y * k }; if (q.confidence < 25 || (y && z.y1 - y * k < 80) || (h === alt && y + alt < im.naturalHeight && z.y0 - y * k > c.height - 80)) continue; W.push(z); }
      }
      URL.revokeObjectURL(u); P.push(linhasDe(W));
    }
  } finally { w.terminate(); }
  return P;
}
