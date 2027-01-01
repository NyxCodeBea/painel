// O calendário do iPhone dentro da agenda. Só lê: para mudar um evento, é lá no calendário.
import * as N from './nuvem.js?v=28';
import { por, um } from './estado.js?v=28';
import { key, mais, LD, wd } from './datas.js?v=28';
import { entende } from './ics.js?v=28';
const K = 'painel.agenda', $ = i => document.getElementById(i); let U, olhou = 0; export const ligar = u => { U = u; };
const guardado = () => { try { return JSON.parse(localStorage.getItem(K)) || null; } catch { return null; } };
export const ligado = () => !!um('cal', 0);
// ---------- buscar ----------
const guarda = t => { try { localStorage.setItem(K, JSON.stringify({ em: Date.now(), o: entende(t, mais(-92), mais(370)) })); } catch {} };
export async function busca(ja) { if (!ligado() || document.hidden || !N.conta() || !navigator.onLine || (!ja && Date.now() - olhou < 300000)) return; olhou = Date.now(); try { const t = await N.rpc('painel_agenda_ler'); if (t === 'desligada') { por('um', 'cal', { x: 0 }); try { localStorage.removeItem(K); } catch {} } else if (t.startsWith('BEGIN:VCALENDAR')) guarda(t); else return; U.draw(); } catch {} }
export const todos = () => ligado() ? (guardado()?.o || []).map((e, i) => ({ ...e, id: 'c' + i, x: e.l || 'Calendário do iPhone', cal: 1 })) : [];
export const eventos = () => todos().filter(e => e.k >= key() && e.k <= mais(6));
// ---------- telas ----------
const li = h => `<div class="li">${h}</div>`, CERTO = '<button class="bt" data-sai>Certo</button>';
function pedir() {
  if (ligado()) { const g = guardado(); return U.abre('Calendário do iPhone', `<p>Está ligado. O que você marcar na agenda Painel aparece aqui.</p>${g ? `<p class="no">Visto às ${new Date(g.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.</p>` : ''}${li('<button class="bt" data-c="agora">Buscar agora</button><button class="lk" data-c="novo">Trocar o link</button><button class="lk" data-c="tira">Desligar</button>')}`); } campo();
}
function campo() { U.abre('Calendário do iPhone', `<ol class="pas"><li>No app Calendário, toque em <strong>Calendários</strong>.</li><li>Toque no <strong>(i)</strong> ao lado de Painel.</li><li>Ligue <strong>Calendário Público</strong>.</li><li>Toque em <strong>Compartilhar link</strong> e copie.</li><li>Cole aqui embaixo.</li></ol><label class="cp">Link da agenda<input id="cl" type="password" autocomplete="off" autocapitalize="off" spellcheck="false"></label><p class="no" style="margin-top:8px">Fica criptografado na sua conta. O painel só lê essa agenda.</p><p class="er" id="ce" role="alert"></p>${li('<button class="bt" data-c="liga">Ligar</button>')}`); }
export async function toque(D, b) {
  const a = D.c;
  if (a === 'pedir') pedir(); else if (a === 'novo') campo();
  else if (a === 'liga') { const u = $('cl').value.trim(), erro = t => { if ($('ce')) $('ce').textContent = t; b.disabled = false; b.textContent = 'Ligar'; }; if (!u) return erro('Cole o link da agenda.'); b.disabled = true; b.textContent = 'Testando...'; let t; try { t = await N.rpc('painel_agenda_ligar', { u }); } catch { return erro('Não consegui falar com a nuvem. Confira a internet e tente de novo.'); } if (t === 'link') return erro('Este não é o link da agenda. Ele começa com webcal:// e vem do app Calendário.'); if (t === 'vazio') return erro('O link não abriu. Veja se Calendário Público está ligado.'); guarda(t); olhou = Date.now(); por('um', 'cal', { x: 1 }); U.draw(); const n = eventos().length; U.abre('Calendário ligado', `<p>${n ? `${n === 1 ? '1 evento' : n + ' eventos'} nos próximos sete dias. Já ${n === 1 ? 'está' : 'estão'} na sua agenda.` : 'Ainda não tem nada marcado nos próximos sete dias. Quando você marcar, aparece aqui.'}</p>${li(CERTO)}`); }
  else if (a === 'agora') { b.disabled = true; b.textContent = 'Buscando...'; await busca(1); $('dlg').close(); }
  else if (a === 'tira') { b.disabled = true; try { await N.rpc('painel_agenda_desligar'); } catch { b.disabled = false; return; } por('um', 'cal', { x: 0 }); try { localStorage.removeItem(K); } catch {} $('dlg').close(); U.draw(); }
  else if (a === 'ver') { const e = todos().find(x => x.id === D.i); if (e) U.abre(e.t, `<p>${LD[wd(e.k)].replace(/^./, c => c.toUpperCase())}, dia ${+e.k.slice(8)}${e.h ? ', às ' + e.h : ', o dia todo'}</p>${e.l ? `<p class="no">${U.esc(e.l)}</p>` : ''}<p class="no" style="margin-top:16px">Para mudar ou apagar, abra o Calendário do iPhone.</p>${li(CERTO)}`); }
}
