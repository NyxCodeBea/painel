// Lê a foto do comprovante aqui mesmo no aparelho. A imagem não é enviada nem guardada em lugar nenhum.
const B = new URL('../leitor/', import.meta.url).href;
export async function lerImagem(arq, andamento) {
  const { default: T } = await import('../leitor/tesseract.esm.min.js');
  const im = new Image(), u = URL.createObjectURL(arq); await new Promise((s, n) => { im.onload = s; im.onerror = n; im.src = u; });
  const k = Math.min(2, 1500 / Math.max(im.naturalWidth, 1), 3200 / im.naturalHeight), c = document.createElement('canvas'); c.width = im.naturalWidth * k; c.height = im.naturalHeight * k;
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.filter = 'grayscale(1)'; x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
  const w = await T.createWorker('por', 1, { workerPath: B + 'worker.min.js', corePath: B, langPath: B, workerBlobURL: false, cacheMethod: 'none', logger: m => m.status === 'recognizing text' && andamento(Math.round(m.progress * 100)) });
  try { return (await w.recognize(c)).data.text; } finally { w.terminate(); }
}
