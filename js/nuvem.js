// Conta e nuvem (Supabase), a mesma conta dos outros apps. A chave abaixo é PÚBLICA:
// quem protege os dados é a regra do banco, em que cada conta só lê e grava a própria linha.
import { E, trocar, juntar, aoSalvar, limpar } from './estado.js?v=25';
const URL_ = 'https://hxskchxnljvkictkpgih.supabase.co', PUB = 'sb_publishable_kW43IRyYvWK1XbEkf2377Q_8sEGq1aX';
const SK = 'painel.nuvem', DONO = 'painel.dono', FOTOS = 'painel.fotos', DIAS = 'painel.dias', TAB = '/rest/v1/painel_progress', TF = '/rest/v1/painel_fotos';
const lerL = (k, p = null) => { try { return JSON.parse(localStorage.getItem(k)) ?? p; } catch { return p; } };
const porL = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let sess = lerL(SK), aviso = '', rodando = null, denovo = false, relogio, mudou = 0, fotos = lerL(FOTOS, {}), indice = lerL('painel.indice', {}), dias = lerL(DIAS, {});
const ouvintes = [];
export const aoSincronizar = f => ouvintes.push(f);
export const conta = () => !!sess;
export const foto = n => fotos[n]?.x || '';
// As fotos dos meses são muitas: ficam num banco próprio do navegador, e cada mês só é baixado quando ela abre.
const BD = 'painel-fotos', abreBD = () => new Promise((s, n) => { const r = indexedDB.open(BD, 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => s(r.result); r.onerror = n; });
const bd = async (modo, f) => { try { const d = await abreBD(); return await new Promise((s, n) => { const t = d.transaction('f', modo), q = f(t.objectStore('f')); t.oncomplete = () => { d.close(); s(q?.result); }; t.onerror = t.onabort = () => { d.close(); n(); }; }); } catch { return null; } };
const fixa = n => n === 'foto' || n === 'capa';
const guardaLocal = (n, v) => { fotos[n] = v; if (fixa(n)) porL(FOTOS, { foto: fotos.foto, capa: fotos.capa }); else return bd('readwrite', s => s.put(v, n)); };
const esvazia = () => { fotos = {}; dias = {}; indice = {}; bd('readwrite', s => s.clear()); };
export const fotosDe = m => Object.keys(indice).filter(n => n.startsWith(`m-${m}-`)).sort();
async function trazer(n, a) {
  if (fotos[n]?.em === indice[n]) return;
  const c = fixa(n) ? null : await bd('readonly', s => s.get(n)); if (c?.em === indice[n]) { fotos[n] = c; return; }
  const q = await pedir(TF + '?select=dados,updated_at&nome=eq.' + encodeURIComponent(n), { headers: H(a) }), x = q.ok && (await q.json())[0];
  if (x && sess && /^data:image\/(png|webp|jpeg);base64,[\w+/=]+$/.test(x.dados)) await guardaLocal(n, { x: x.dados, em: +new Date(x.updated_at) });
}
export async function carregarMes(m) { try { const a = navigator.onLine ? await ficha() : ''; for (const n of fotosDe(m)) await trazer(n, a); } catch {} }
export async function carregar(n) { try { if (indice[n]) await trazer(n, navigator.onLine ? await ficha() : ''); } catch {} }
// Cópias diárias que o banco guarda sozinho.
const TC = '/rest/v1/painel_copias';
export async function copias() { const a = await ficha(), r = await pedir(TC + '?select=dia&order=dia.desc&limit=30', { headers: H(a) }); if (r.status === 404) return []; if (!r.ok) throw new Error('copias'); return r.json(); }
export async function copia(dia) { const a = await ficha(), r = await pedir(TC + '?select=data&dia=eq.' + encodeURIComponent(dia), { headers: H(a) }); return r.ok ? (await r.json())[0]?.data : null; }
export async function apagarFoto(n) { const a = await ficha(), r = await pedir(TF + '?nome=eq.' + encodeURIComponent(n), { method: 'DELETE', headers: H(a) }); if (!r.ok) throw new Error('foto'); mexeu++; delete fotos[n]; delete indice[n]; porL('painel.indice', indice); await bd('readwrite', s => s.delete(n)); }
export async function rpc(nome, dados = {}) { const r = await pedir('/rest/v1/rpc/' + nome, { method: 'POST', headers: H(await ficha()), body: JSON.stringify(dados) }); if (!r.ok) throw new Error('rpc'); return r.status === 204 ? '' : r.json(); }
export const estudos = () => dias;

async function pedir(url, op = {}) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 20000);
  try { return await fetch(URL_ + url, { ...op, signal: op.keepalive ? undefined : c.signal, headers: { apikey: PUB, 'Content-Type': 'application/json', ...op.headers } }); } finally { clearTimeout(t); }
}
const abrir = j => { sess = { a: j.access_token, r: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, ult: sess?.ult || 0 }; porL(SK, sess); };
async function ficha() {
  if (Date.now() < sess.exp - 60000) return sess.a;
  const r = await pedir('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: sess.r }) });
  if (r.ok) { abrir(await r.json()); return sess.a; }
  if ([400, 401, 403].includes(r.status)) {
    const s = lerL(SK); if (s && s.r !== sess.r) { sess = s; return ficha(); } // outra aba renovou antes
    sess = null; porL(SK, null); throw new Error('sessao');
  }
  throw new Error('nuvem');
}
export async function entrar(email, senha) {
  let r; try { r = await pedir('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: email.trim(), password: senha }) }); } catch { throw new Error('Sem internet agora. Tente de novo.'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(r.status === 429 ? 'Muitas tentativas. Espere alguns minutos.' : r.status < 500 ? 'E-mail ou senha errados.' : 'A nuvem não respondeu. Tente de novo.');
  const id = j.user?.id || '', dono = lerL(DONO);
  if (dono && dono !== id) { limpar(); esvazia(); } // outra conta começa vazia
  porL(DONO, id); abrir(j); await sincronizar();
}
export const esqueci = email => pedir('/auth/v1/recover?redirect_to=' + encodeURIComponent('https://nyxcodebea.github.io/traco/'), { method: 'POST', body: JSON.stringify({ email: email.trim() }) });
// Sair: primeiro sobe tudo, só depois apaga deste aparelho.
export async function sair() {
  clearTimeout(relogio); if (rodando) await rodando; await sincronizar(); clearTimeout(relogio);
  if (!sess) throw new Error('Entre de novo antes de sair, para nada se perder.');
  if (aviso) throw new Error('Preciso da nuvem para guardar tudo antes de sair. Tente de novo daqui a pouco.');
  const a = sess.a; sess = null; mudou = 0; esvazia(); limpar();
  pedir('/auth/v1/logout?scope=local', { method: 'POST', headers: { Authorization: 'Bearer ' + a } }).catch(() => {});
}
const H = a => ({ Authorization: 'Bearer ' + a }), SOBE = a => ({ ...H(a), Prefer: 'resolution=merge-duplicates,return=minimal' });
const enviar = async (a, keepalive) => { const r = await pedir(TAB + '?on_conflict=user_id', { method: 'POST', keepalive, headers: SOBE(a), body: JSON.stringify({ data: E(), updated_at: new Date().toISOString() }) }); if (!r.ok) throw new Error(r.status === 400 ? 'recusado' : 'envio'); };
// Dias estudados: lê só os dias de cada app, nunca muda nada neles.
async function buscarDias(a) {
  const T = { idiomas: ['progress', 'days'], python: ['passinho_progress', 'dias'], ia: ['faisca_progress', 'dias'], seg: ['brechinha_progress', 'dias'] };
  await Promise.all(Object.entries(T).map(async ([k, [t, c]]) => { try { const r = await pedir(`/rest/v1/${t}?select=x:data->${c}`, { headers: H(a) }); if (r.ok) dias[k] = Object.keys((await r.json())[0]?.x || {}).sort().slice(-60); } catch {} }));
  if (sess) porL(DIAS, dias);
}
let mexeu = 0, subindo = 0; // se uma foto subiu ou saiu durante a busca, a lista que chegou já está velha
async function buscarFotos(a) {
  const v = mexeu; if (subindo) return;
  const r = await pedir(TF + '?select=nome,updated_at', { headers: H(a) }); if (!r.ok) return;
  const novo = {}; for (const f of await r.json()) novo[f.nome] = +new Date(f.updated_at); if (!sess || v !== mexeu || subindo) return;
  indice = novo; porL('painel.indice', indice);
  for (const n of Object.keys(fotos)) if (!indice[n]) delete fotos[n]; // apagada em outro aparelho
  for (const n of Object.keys(indice)) if (!/^[mc]-/.test(n)) await trazer(n, a); // fotos dos meses e comprovantes só quando ela abre
}
export async function guardarFoto(nome, dados) {
  subindo++;
  try {
    const a = await ficha(), em = new Date().toISOString(), r = await pedir(TF + '?on_conflict=user_id,nome', { method: 'POST', headers: SOBE(a), body: JSON.stringify({ nome, dados, updated_at: em }) });
    if (!r.ok) throw new Error('foto');
    mexeu++; indice[nome] = +new Date(em); porL('painel.indice', indice); await guardaLocal(nome, { x: dados, em: +new Date(em) });
  } finally { subindo--; }
}
export function sincronizar() {
  if (!sess) return Promise.resolve();
  if (rodando) { denovo = true; return rodando; }
  rodando = (async () => {
    try {
      const a = await ficha(), r = await pedir(TAB + '?select=data', { headers: H(a) });
      if (r.status === 404) { aviso = 'Falta criar a tabela do painel no Supabase.'; await buscarDias(a); }
      else {
        if (!r.ok) throw new Error('busca');
        const la = (await r.json())[0]?.data; if (la) trocar(juntar(E(), la));
        const v = mudou; await enviar(a); if (v === mudou) mudou = 0;
        await Promise.all([buscarDias(a), buscarFotos(a)]);
        if (sess) { sess.ult = Date.now(); porL(SK, sess); } aviso = '';
      }
    } catch (x) { aviso = x.message === 'recusado' ? 'O banco recusou um dado da grana. Está salvo neste aparelho; me avise para corrigir.' : !sess ? 'Entre de novo na sua conta.' : 'Sem conexão com a nuvem. Está salvo neste aparelho e sobe sozinho depois.'; }
    rodando = null; ouvintes.forEach(f => f());
    if (denovo) { denovo = false; agendar(500); }
  })();
  return rodando;
}
const agendar = ms => { clearTimeout(relogio); relogio = setTimeout(sincronizar, ms); };
// Envia quando ela para de mexer e, mexendo sem parar, no máximo a cada 5 segundos.
let desde = 0;
aoSalvar(() => { if (!mudou) desde = Date.now(); mudou++; if (sess) agendar(Math.max(0, Math.min(1800, desde + 5000 - Date.now()))); });
// Com a tela aberta, busca de tempos em tempos o que mudou no outro aparelho.
setInterval(() => { if (sess && !document.hidden) sincronizar(); }, 45000);
document.addEventListener('visibilitychange', () => {
  if (!sess) return; if (!document.hidden) return void sincronizar();
  if (mudou && !aviso && Date.now() < sess.exp - 5000 && JSON.stringify(E()).length < 60000) { clearTimeout(relogio); const v = mudou; enviar(sess.a, true).then(() => { if (v === mudou) mudou = 0; }).catch(() => {}); }
});
addEventListener('online', () => sincronizar());
export const semNuvem = () => !!aviso;
export const situacao = () => aviso || (rodando ? 'Salvando...' : sess?.ult ? 'Tudo salvo na nuvem às ' + new Date(sess.ult).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '.' : '');
