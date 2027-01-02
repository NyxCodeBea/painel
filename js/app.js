import { E, por, tirar, lista, um } from './estado.js?v=37';
import * as N from './nuvem.js?v=37';
import { LD, SD, key, mais, sem, wd, ler } from './datas.js?v=37';
import * as G from './grana.js?v=37';
import * as V from './livros.js?v=37';
import * as M_ from './meses.js?v=37';
import * as X from './financas.js?v=37';
import * as DS from './desejos.js?v=37';
import * as RO from './roleta.js?v=37';
import * as YT from './videos.js?v=37';
import * as CB from './cabeca.js?v=37';
import * as LM from './leitura.js?v=37';
import * as GD from './guardados.js?v=37';
import { arte } from './icones.js?v=37';
import * as FO from './folhinha.js?v=37';
import * as MS from './mensal.js?v=37';
import * as CA from './calendario.js?v=37';
import * as SM from './semana.js?v=37';
import * as BN from './banco.js?v=37';
import * as F_ from './fin.js?v=37';
const $ = i => document.getElementById(i), esc = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';'), C = s => s.replace(/^./, c => c.toUpperCase());
const AR = { pro: 'Profissional', pes: 'Pessoal', esp: 'Espiritual', fin: 'Financeira' };
const CIR = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m8 12.300 2.700 2.700L16 9.700"/></svg>';
const MAIS = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
const ck = (at, ok, t) => `<button class="ck" ${at} aria-pressed="${!!ok}" aria-label="Marcar ${esc(t)}">${CIR}</button>`;
const quando = k => `${LD[wd(k)]}, dia ${+k.slice(8)}`;
let area = 'pro', tela = 'hoje', qualFoto = '';

// Compromissos de hoje até 7 dias à frente, mais os atrasados e os futuros com data.
function agenda() {
  const h = key(), out = [];
  for (const e of lista('ev')) {
    if (MS.some(e)) continue;
    if (e.rep) { for (let i = 0; i < 7; i++) { const k = mais(i); if (e.rep.includes(wd(k)) && k >= e.d) out.push({ ...e, k, ok: !!e.ok?.[k] }); } }
    else if (e.d >= h || (!e.ok?.[e.d] && e.d >= mais(-14))) out.push({ ...e, k: e.d, ok: !!e.ok?.[e.d] });
  }
  out.push(...G.vencem(), ...CA.eventos(), ...MS.pedidos(), ...RO.lembra());
  return out.sort((a, b) => (a.k + (a.h || '99')) < (b.k + (b.h || '99')) ? -1 : 1);
}
const alvo = a => { const x = E().alvo[a]; return !x || x.del || !x.t || (x.ok && x.ok !== sem()) ? null : x; };

// Os próximos dias: o dia aparece uma vez só, grande, e ao lado o que tem nele, com desenho e cor.
function porDia(L, h) {
  const G_ = []; for (const e of L) { const u = G_[G_.length - 1]; u?.k === e.k ? u.l.push(e) : G_.push({ k: e.k, l: [e] }); }
  return G_.map(({ k, l }) => `<div class="dgr ${k === h ? 'h' : ''}"><div class="dgd"><span>${k === h ? 'Hoje' : SD[wd(k)]}</span><b>${+k.slice(8)}</b>${k.slice(0, 7) !== h.slice(0, 7) ? `<span>${new Date(k + 'T12:00').toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}</span>` : ''}</div><div class="dgl">${l.map(e => `<div class="ln ${e.ok ? 'ok' : ''}"><i class="stk t-${e.fix ? 'fin' : e.a || 'pes'}">${arte(FO.desenho(e))}</i><button class="o" ${e.prox ? 'data-j="prox" data-i' : e.cal ? 'data-c="ver" data-i' : e.fix ? 'data-g="ev" data-i' : 'data-ev'}="${esc(e.id)}" data-k="${k}"><span class="tx">${esc(e.t)}</span><em>${[e.h, e.x || AR[e.a]].filter(Boolean).map(esc).join(', ')}</em></button>${e.cal || e.prox ? '' : e.fix ? ck(`data-g="ev" data-i="${esc(e.id)}"`, 0, e.t) : ck(`data-ok="${esc(e.id)}" data-k="${k}"`, e.ok, e.t)}</div>`).join('')}</div></div>`).join('') || '<p class="vz">Semana livre.</p>';
}
document.querySelectorAll('#ajs>button>i').forEach((x, i) => { x.outerHTML = arte(['agenda', 'foto', 'sair'][i]); });
const draw = () => F_.numaVez(desenhaTudo);
function desenhaTudo() {
  const h = key(); $('nome').textContent = um('nome', '2027'); $('data').textContent = `${C(LD[wd(h)])}, ${+h.slice(8)} ${new Date().toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}`;
  $('agenda').innerHTML = porDia(agenda(), h); $('lcal').hidden = CA.ligado();
  SM.desenha(); FO.desenha();
  const D = N.estudos(), s0 = sem();
  const dias = [0, 1, 2, 3, 4, 5, 6].map(i => mais(i, s0));
  $('apps').innerHTML = [['idiomas', 'Idiomas', 'fala'], ['python', 'Python', 'codigo'], ['ia', 'IA', 'faisca'], ['seg', 'Segurança', 'escudo']].map(([k, t, d_]) => { const n = dias.filter(d => D[k]?.includes(d)).length; return `<div class="esd" role="img" aria-label="${t}: ${n} ${n === 1 ? 'dia' : 'dias'} nesta semana"><div>${arte(d_)}<p><b>${n}</b> ${n === 1 ? 'dia' : 'dias'}</p></div><h4>${t}</h4><div class="sed">${dias.map(d => `<i class="${D[k]?.includes(d) ? 'f' : ''}${d === h ? ' h' : ''}">${SD[wd(d)][0]}</i>`).join('')}</div></div>`; }).join('');
  $('pas').innerHTML = Object.keys(AR).map(a => `<button data-area="${a}" aria-pressed="${a === area}"><i class="stk t-${a}">${arte({ pro: 'maleta', pes: 'flor', esp: 'vela', fin: 'nota' }[a])}</i>${AR[a]}</button>`).join('');
  const x = alvo(area), M = lista('ano').filter(m => m.a === area);
  const fl = '<svg viewBox="0 0 24 24"><use href="#flr"/></svg>', nf = M.filter(m => m.ok).length;
  $('qd').innerHTML = `<section class="av a_${area} ${x?.ok ? 'ok' : ''}"><p class="avh">${x?.ok ? 'feito nesta semana' : 'nesta semana'}</p>${arte(x ? FO.desenho({ t: x.t, a: area }) : 'alvo')}${x ? `<button class="r tx" data-alvo="${area}">${esc(x.t)}</button><button class="ck tkf" data-sok="${area}" aria-pressed="${!!x.ok}" aria-label="Marcar ${esc(x.t)}">${fl}</button>` : `<button class="r um1" data-alvo="${area}">Escolher um alvo</button>`}</section><section class="se"><header><h3>Em ${M_.nome(M_.agora(), 0)}</h3><button class="mz" data-nmes="${area}" aria-label="Nova meta do mês">${MAIS}</button></header>${M_.htmlMetas(M_.agora(), area) || '<p class="vz">Um passo pequeno, só para este mês.</p>'}</section><section class="se"><header><h3>Até dezembro</h3><button class="mz" data-ano="${area}" aria-label="Nova meta">${MAIS}</button></header>${M.length ? `<p class="avh">${nf === M.length ? 'tudo realizado' : nf ? `${nf} de ${M.length} ${nf === 1 ? 'realizado' : 'realizados'}` : M.length === 1 ? 'um sonho a caminho' : `${M.length} sonhos a caminho`}</p><div class="pos_">${M.map(m => `<div class="po ${m.ok ? 'ok' : ''}"><button data-meta="${esc(m.id)}"><i>${arte(FO.desenho({ t: m.t, a: area }))}</i><span class="tx">${esc(m.t)}</span></button><button class="ck tkf" data-mok="${esc(m.id)}" aria-pressed="${!!m.ok}" aria-label="Marcar ${esc(m.t)}">${fl}</button></div>`).join('')}</div>` : '<p class="vz">Essa parte é só sua. Conte quando quiser.</p>'}</section>`;
  if (tela === 'metas' && area === 'pes') M_.trazFotos();
  if (tela === 'grana') G.desenha(); if (tela === 'fin') X.desenha(); V.desenha(); M_.desenha(); RO.desenha(tela === 'rest'); LM.desenha(); GD.desenha();
  CB.desenha(AR, esc); YT.desenha(tela === 'yt');
  const foto = N.foto('foto'); document.querySelectorAll('.eu').forEach(i => { i.hidden = !foto; if (foto && i.src !== foto) i.src = foto; });
  $('nuvem').textContent = N.situacao(); FO.aviso(); mapa();
}
// Os textos compridos vão para onde há espaço, longe do rosto.
function encaixa(l) { const o = [], v = [0, 3, 1, 4, 2].filter(i => i < l.length); [...l].sort((a, b) => b.t.length - a.t.length).forEach((c, i) => { o[v[i]] = c; }); return o; }
// Em volta da foto ficam as metas do ano: a última que ela criou sempre aparece, e as outras se revezam a cada dia.
function frente() {
  const M = lista('ano').filter(m => !m.ok); if (!M.length) return lista('cab').slice(-5).map(c => ({ ...c, at: 'mv' }));
  const nova = M.pop(), n = Math.min(4, M.length), i = M.length ? Math.floor(Date.parse(key() + 'T12:00Z') / 864e5) * n % M.length : 0;
  return [...Array.from({ length: n }, (_, k) => M[(i + k) % M.length]), nova].map(m => ({ ...m, at: 'meta' }));
}
// Os cinco desejos do mês, na mesma forma.
function doMes() {
  const m = M_.agora(), L = DS.doMes(m), v = [0, 1, 2, 3, 4].find(i => !L.some(x => x.i === i)), novo = t => ({ t, at: 'd', id: 'abre', x: ` data-k="${m}" data-i="${v}"`, mais: 1 });
  return [...L.map(x => ({ t: x.t, ok: x.ok, at: 'd', id: 'abre', x: ` data-k="${m}" data-i="${x.i}"` })), ...(v == null ? [] : [novo(L.length ? 'Mais um desejo' : 'Escolher os meus 5 desejos')])];
}
// Na primeira vez que ela abre no dia, as metas do ano aparecem por 5 segundos. Depois fica o mês. Tocar na letra de mão troca.
let modo = '', virou = 0, mudando = false; const VISTO = 'painel.ano', lerV = () => { try { return localStorage.getItem(VISTO); } catch { return ''; } }, viu = () => { clearTimeout(virou); virou = 0; try { localStorage.setItem(VISTO, key()); } catch {} };
const troca = m => { modo = m; mudando = true; mapa(); mudando = false; };
function espera() { virou = setTimeout(() => { if (document.hidden || tela !== 'hoje' || $('dlg').open) return espera(); viu(); troca('mes'); }, 5000); }
function qualModo() { if (lerV() !== key()) { if (!virou) { modo = 'ano'; espera(); } } else if (!modo) modo = 'mes'; }
// Ligadas a ela por linha tracejada.
function mapa() {
  const B = $('mapa'); if (tela !== 'hoje' || !B.clientWidth) return;
  const P = [['r', .04, .13, .30, 138], ['l', .035, .36, .53, 122], ['r', .035, .46, .61, 102], ['l', .035, .65, .82, 122], ['r', .035, .80, .70, 124]], T = encaixa((qualModo(), modo) === 'mes' ? doMes() : frente()), foto = N.foto('foto');
  B.classList.toggle('tr', mudando); const mao = modo === 'mes' ? `desejos de ${M_.nome(M_.agora(), 0)}` : 'metas do ano';
  B.innerHTML = `<svg></svg><button class="mao" data-vira aria-label="${C(mao)}. Trocar">${mao}</button>` + (foto ? '<img alt="">' : '<div class="ft"><p class="s">Falta você aqui</p><button class="bt" data-foto="foto">Colocar minha foto</button></div>') + T.map((c, i) => `<button class="pi ${c.ok ? 'ok' : ''} ${c.mais ? 'ma' : ''}" data-${c.at}="${esc(c.id)}"${c.x || ''} style="${P[i][0] === 'l' ? 'left' : 'right'}:${P[i][1] * 100}%;top:${P[i][2] * 100}%;max-width:${P[i][4] * (B.clientWidth > 420 ? 1.3 : B.clientWidth / 393)}px">${c.ok ? '<svg class="fl_" viewBox="0 0 24 24"><use href="#flr"/></svg>' : ''}<span>${esc(c.t)}</span></button>`).join('');
  if (!foto) return;
  const im = B.querySelector('img'), fios = () => {
    const W = B.clientWidth, H = B.clientHeight, iw = H * (im.naturalWidth / im.naturalHeight || .52), ix = W / 2 - iw * .53; let d = '';
    B.querySelectorAll('.pi').forEach((b, i) => { const x = b.offsetLeft + b.offsetWidth / 2, up = i === 4, y = up ? b.offsetTop : b.offsetTop + b.offsetHeight, ex = ix + iw * [.93, .2, 1.04, .06, 1.06][i], ey = H * P[i][3]; if (Math.abs(ex - x) > 14 && (up ? ey < y : ey > y)) d += `M${x} ${y}Q${x + (ex - x) * .18} ${ey} ${ex} ${ey}`; });
    B.querySelector('svg').innerHTML = `<path d="${d}"/>`; };
  im.onload = fios; im.src = foto;
}
function ir(v) { if (v !== 'mes') M_.fecha(); if (v !== 'fin') X.zera(); tela = v; $('app').dataset.t = v; document.querySelectorAll('.v').forEach(e => e.classList.toggle('on', e.id === v)); $('app').classList.toggle('on', v !== 'entrar'); document.querySelectorAll('#doca button').forEach(b => b.dataset.ir === ({ livros: 'mural', rest: 'mural', yt: 'cabeca', mes: 'mural', fin: 'grana' }[v] || v) ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); scrollTo(0, 0); if (v !== 'entrar') draw(); }
// Sem conta, a tela fica vazia: nada dela sobra escondido na página.
function tranca() { YT.fechaLer(); YT.lista_(); ['revs', 'mcapa', 'mmetas', 'mfotos', 'mais_', 'tmetas', 'ano_', 'agenda', 'folhinha', 'vaso', 'vasot', 'vasof', 'alvos', 'apps', 'pas', 'qd', 'cols', 'cb-t', 'cb-c', 'cb-d', 'yt-p', 'yt-c', 'mem', 'rs-mu', 'rs-q', 'rs-to', 'rs-li', 'nl', 'nl2', 'lvs', 'lm-m', 'lm-e', 'lm-j', 'gdl', 'livre', 'acoes', 'passo', 'vence', 'gastos', 'onde', 'organiza', 'fi', 'mapa', 'dc', 'nome', 'data', 'nuvem'].forEach(i => { $(i).textContent = ''; }); [...document.querySelectorAll('.eu')].forEach(i => { i.removeAttribute('src'); i.hidden = true; }); if ($('dlg').open) $('dlg').close(); ir('entrar'); }

const abre = (t, h) => { $('dt').textContent = t; $('dc').innerHTML = h; if (!$('dlg').open) $('dlg').showModal(); $('dlg').scrollTop = 0; $('dt').focus({ preventScroll: true }); };
const UI = { esc, abre, CIR, MAIS, SETA: '<svg class="seta" viewBox="0 0 24 24"><path d="m10 6 6 6-6 6"/></svg>', ir: v => { if ($('dlg').open) $('dlg').close(); ir(v); }, draw: () => draw() }; G.ligar(UI, BN.lembrete); BN.ligar(UI); V.ligar(UI); M_.ligar(UI); DS.ligar(UI, M_); SM.ligar(UI, alvo, AR); CA.ligar(UI); MS.ligar(UI); FO.ligar(UI, AR); RO.ligar(UI); YT.ligar(UI); LM.ligar(UI, M_); GD.ligar(UI); X.ligar(UI);
const li = h => `<div class="li">${h}</div>`, SAI = '<button class="lk" data-sai>Fechar</button>';
const pede = (t, v, k, p = '') => { abre(t, `<textarea id="fala" aria-label="${esc(t)}" placeholder="${esc(p)}">${esc(v)}</textarea><div class="li"><button class="bt" data-sv="${k}">Guardar</button>${SAI}</div>`); $('fala').focus(); };
// Corrigir o texto de qualquer coisa que ela escreveu. Nas metas, dá para trocar a área também.
let corr = null;
function edita(c, i) {
  const x = E()[c][i]; if (!x || x.del) return; corr = { c, i };
  abre('Editar', `<textarea id="fala" aria-label="Editar">${esc(x.t)}</textarea>${c === 'ano' || c === 'mm' ? `<div class="esc" id="ear">${Object.keys(AR).map(a => `<button class="tj" data-ar="${a}" aria-pressed="${a === x.a}">${AR[a]}</button>`).join('')}</div>` : ''}<p class="er" id="eer" role="alert"></p>${li(`<button class="bt" data-corrige>Guardar</button>${SAI}`)}`); $('fala').focus(); $('fala').setSelectionRange(x.t.length, x.t.length);
}
// O alvo da semana e o desejo que nasceram dessa meta levam o texto novo junto.
function corrige() {
  const t = $('fala').value.trim(), { c, i } = corr, x = E()[c][i], a = $('ear')?.querySelector('[aria-pressed=true]')?.dataset.ar; if (!t) { $('eer').textContent = 'Escreva o texto.'; return; }
  if (c === 'ano') { const v = E().alvo[x.a]; if (v && !v.del && v.t === x.t) por('alvo', x.a, { t }); }
  if (c === 'mm') for (const d of lista('des')) if (d.t === x.t && d.id.startsWith(x.m)) por('des', d.id, { t });
  por(c, i, { t, ...(a ? { a } : {}) }); if (a) area = a; $('dlg').close(); draw();
}
const dizDia = e => e.rep ? (e.rep.length === 7 ? 'Todo dia' : 'Toda semana: ' + e.rep.map(i => LD[i]).join(', ')) : C(quando(e.d));
function guarda(t) {
  if (GD.acha(t)) return GD.solto(t);
  if (G.ehGasto(t)) return G.anota(t);
  const pg = M_.lePaginas(t); if (pg) return M_.anotaPaginas(pg);
  const r = ler(t);
  if (!r.d) { por('cab', '', { t: r.t, a: r.a }); return draw(); }
  const id = por('ev', '', { t: r.t, d: r.d, h: r.h, a: r.a, ...(r.rep ? { rep: r.rep } : {}), ...(r.mes ? { mv: 1 } : {}) }); draw();
  abre('Foi para a agenda', `<div class="esc"><span class="tj">${esc(r.t)}</span></div><p>${dizDia(r)}${r.h ? ', às ' + r.h : ''}</p>${r.rep ? '' : MS.comChips(id)}${li(`<button class="bt" data-sai>Certo</button><button class="lk" data-tira="ev" data-i="${id}">Desfazer</button>`)}`);
}
// Fechamento: só toques. O que deu certo sai, o que não deu continua.
async function reduzir(f, max = 1200, q = .88) { // deixa a foto leve e mantém o fundo transparente
  const im = new Image(), u = URL.createObjectURL(f); await new Promise((s, n) => { im.onload = s; im.onerror = n; im.src = u; });
  const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = im.naturalWidth * k; c.height = im.naturalHeight * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
  let d = c.toDataURL('image/webp', q); if (!d.startsWith('data:image/webp')) d = c.toDataURL(f.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', Math.min(q, .86)); return d;
}
$('arq').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; abre('Guardando', '<p>Só um instante.</p>'); try { await N.guardarFoto(qualFoto, await reduzir(f)); $('dlg').close(); draw(); } catch { abre('Não deu certo', `<p>A foto não foi guardada. Confira a internet e tente de novo.</p>${li(SAI)}`); } };
$('arqr').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) RO.recebe(f, reduzir); };
$('arqs').onchange = e => { const F = [...e.target.files]; e.target.value = ''; if (F.length) M_.receber(F, reduzir); };
$('fe').onsubmit = async e => { e.preventDefault(); $('erro').textContent = ''; $('bte').disabled = true; $('bte').textContent = 'Entrando...'; try { await N.entrar($('email').value, $('senha').value); $('senha').value = ''; $('email').value = ''; FO.entrou(); ir('hoje'); } catch (x) { $('erro').textContent = x.message; } $('bte').disabled = false; $('bte').textContent = 'Entrar'; };
$('esq').onclick = async () => { if (!$('email').value.includes('@')) { $('erro').textContent = 'Escreva o seu e-mail primeiro.'; return; } try { await N.esqueci($('email').value); $('erro').textContent = 'Se essa conta existir, o link chega no e-mail.'; } catch { $('erro').textContent = 'Sem internet agora. Tente de novo.'; } };
$('arqf').onchange = e => { const F = [...e.target.files]; e.target.value = ''; if (F.length) X.prints(F); };
$('arqe').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) BN.arquivo(f); };
$('arqc').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) G.foto(f, reduzir); };
$('arqj').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) X.arquivo(f); };
document.addEventListener('change', e => { if (e.target.dataset?.muda) G.muda(e.target); });
$('rec').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) G.recibo(f); };
$('sgasto').onsubmit = e => { e.preventDefault(); const t = $('gasto').value.trim(); if (t) { $('gasto').value = ''; $('gasto').blur(); G.anota(t); } };
// Tocar fora da janela também fecha.
$('dlg').addEventListener('click', e => { if (e.target === $('dlg')) { const r = $('dlg').getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) $('dlg').close(); } });
$('solta').onsubmit = e => { e.preventDefault(); const t = $('idea').value.trim(); if (t) { $('idea').value = ''; $('idea').blur(); guarda(t); } };
document.addEventListener('click', async ev => {
  const b = ev.target.closest('button'); if (!b || b.closest('#entrar')) return; const D = b.dataset, fim = () => { $('dlg').close(); draw(); };
  if (D.ir) ir(D.ir);
  else if (D.ok) { const e = E().ev[D.ok], ok = { ...e.ok }; ok[D.k] ? delete ok[D.k] : ok[D.k] = 1; por('ev', D.ok, { ok }); draw(); }
  else if (D.sok) { por('alvo', D.sok, { ok: E().alvo[D.sok].ok ? '' : sem() }); draw(); }
  else if (D.mok) { por('ano', D.mok, { ok: !E().ano[D.mok].ok }); draw(); }
  else if (D.area) { area = D.area; draw(); }
  else if (D.g) BN.toque(D) || G.toque(D, b) || X.toque(D, b);
  else if (D.b) V.toque(D, b);
  else if ('vira' in D) { viu(); troca(modo === 'mes' ? 'ano' : 'mes'); }
  else if (D.j) MS.toque(D, b);
  else if (D.r) RO.toque(D, b);
  else if (D.y) YT.toque(D);
  else if (D.l) LM.toque(D, b);
  else if (D.h) GD.toque(D, b);
  else if (D.f === 'novo') pede(FO.nomeDia(D.k), '', 'g' + D.k, 'Dentista às 15h');
  else if (D.f) FO.toque(D);
  else if (D.c) CA.toque(D, b);
  else if (D.w) SM.toque(D, b);
  else if (D.d) DS.toque(D);
  else if (D.m) M_.toque(D, b);
  else if (D.nmes) M_.novaMeta(D.nmes);
  else if ('add' in D) pede('Anotar compromisso', '', 'g', 'Dentista quinta às 15h');
  else if (D.alvo) pede('Alvo da semana', alvo(D.alvo)?.t || '', 's' + D.alvo);
  else if (D.edita) edita(D.edita, D.i);
  else if (D.ar) b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  else if ('corrige' in D) corrige();
  else if (D.ano) pede('Meta do ano', '', 'a' + D.ano);
  else if (D.meta) { const m = E().ano[D.meta]; abre(m.t, `<p>${AR[m.a]}, até dezembro.</p>${li(`<button class="bt" data-semana="${D.meta}">Virar alvo da semana</button><button class="lk" data-edita="ano" data-i="${D.meta}">Editar</button><button class="lk" data-tira="ano" data-i="${D.meta}">Apagar a meta</button>`)}`); }
  else if (D.semana) { const m = E().ano[D.semana]; por('alvo', m.a, { t: m.t, ok: '' }); fim(); }
  else if (D.mem) abre(E().mem[D.mem].t, li(`<button class="bt" data-sai>Fechar</button><button class="lk" data-edita="mem" data-i="${D.mem}">Editar</button><button class="lk" data-tira="mem" data-i="${D.mem}">Apagar</button>`));
  else if (D.ev && /^fechar a semana$/i.test(E().ev[D.ev].t)) SM.toque({ w: 'fechar' });
  else if (D.ev) { const e = E().ev[D.ev]; abre(e.t, `<p>${dizDia(e)}${e.h ? ', às ' + esc(e.h) : ''}</p>${e.rep ? '' : MS.comChips(D.ev)}${li(`<button class="bt" data-sai>Fechar</button><button class="lk" data-edita="ev" data-i="${D.ev}">Editar</button>${e.rep ? '' : `<button class="lk" data-j="dia" data-i="${D.ev}">Mudar o dia</button>`}<button class="lk" data-tira="ev" data-i="${D.ev}">${e.rep ? 'Parar de repetir' : 'Apagar'}</button>`)}`); }
  else if (b.id === 'bom') pede('Um dia bom', '', 'm');
  else if (D.sv) { const t = $('fala').value.trim(), k = D.sv, a = k.slice(1); if (!t) return; $('dlg').close(); if (k[0] === 'g' && a) return guarda(FO.comDia(t, a)); if (k === 'g') { const r = ler(t); return guarda(r.d ? t : t + ' hoje'); } if (k === 'm') por('mem', '', { t, d: M_.qual() === M_.agora() ? key() : M_.qual() + '-28' }); else if (k[0] === 's') por('alvo', a, { t, ok: '' }); else por('ano', '', { t, a }); draw(); }
  else if (D.mv) abre(E().cab[D.mv].t, `<div class="esc">${[...Object.keys(AR), 'dia'].map(a => `<button class="tj" data-vai="${a}" data-i="${D.mv}">${a === 'dia' ? 'Um dia' : AR[a]}</button>`).join('')}</div><div class="li"><button class="lk" data-edita="cab" data-i="${D.mv}">Editar</button><button class="lk" data-tira="cab" data-i="${D.mv}">Apagar</button>${SAI}</div>`);
  else if (D.vai) { por('cab', D.i, { a: D.vai }); fim(); }
  else if (D.tira) { tirar(D.tira, D.i); fim(); }
  else if (D.foto) { qualFoto = D.foto === 'capa' ? 'capa-' + M_.qual() : D.foto; $('arq').click(); }
  else if (b.id === 'sair') { b.disabled = true; try { await N.sair(); tranca(); } catch (x) { abre('Ainda não', `<p>${esc(x.message)}</p>${li(SAI)}`); } b.disabled = false; }
  else if ('sai' in D) $('dlg').close();
});
N.aoSincronizar(() => { if (!N.conta()) return tranca(); if (!N.semNuvem()) F_.herdar(E(), por); if (tela !== 'entrar') { draw(); if (!N.semNuvem()) { M_.virada(); CA.busca(); } } });
// O teclado do celular empurra a janela para cima, em vez de cobrir o campo.
const vv = window.visualViewport; if (vv) { const t = () => $('dlg').style.setProperty('--teclado', Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) + 'px'); vv.addEventListener('resize', t); vv.addEventListener('scroll', t); }
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => N.conta() && mapa(), 120); });
// O resumo do mês que passou espera ela fechar o aviso de hoje.
$('dlg').addEventListener('close', () => { if (FO.mostrou() && N.conta() && !N.semNuvem()) setTimeout(() => M_.virada(), 300); });
document.addEventListener('visibilitychange', () => { if (FO.voltou() && N.conta() && tela !== 'entrar') draw(); });
if (N.conta()) { if (!FO.jaViu()) FO.entrou(); ir('hoje'); N.sincronizar(); } else ir('entrar');
// Quando sai uma versão nova, o painel se atualiza sozinho, sem interromper o que ela está escrevendo.
const VER = +new URL(import.meta.url).searchParams.get('v') || 0; let olhou = 0;
async function novidade() {
  if (document.hidden || !navigator.onLine || Date.now() - olhou < 60000) return; olhou = Date.now();
  try {
    const r = await fetch('./?t=' + olhou, { cache: 'no-store' }), v = r.ok && +(await r.text()).match(/app\.js\?v=(\d+)/)?.[1]; if (!v || v <= VER || sessionStorage.getItem('painel.nova') === String(v)) return;
    const ocupada = () => $('dlg').open || [...document.querySelectorAll('input:not([type=file]),textarea')].some(i => i.offsetParent && i.value), vai = () => { if (ocupada()) return setTimeout(vai, 3000); sessionStorage.setItem('painel.nova', v); FO.guardaVisto(); location.replace('./?n=' + v); }; vai();
  } catch {}
}
if (new URLSearchParams(location.search).has('n')) history.replaceState(null, '', './');
novidade(); document.addEventListener('visibilitychange', novidade); setInterval(novidade, 300000);
