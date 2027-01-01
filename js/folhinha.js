// A folhinha do mês: um desenho em cada dia que tem coisa, a janela do dia e o aviso de hoje quando ela entra.
import { E, lista } from './estado.js?v=33';
import { key, mais, LD, wd } from './datas.js?v=33';
import { ic } from './icones.js?v=33';
import * as G from './grana.js?v=33';
import * as CA from './calendario.js?v=33';
import * as MS from './mensal.js?v=33';
let U, AR, mes = '', hoje_ = false; export const ligar = (u, ar) => { U = u; AR = ar; };
const $ = i => document.getElementById(i), C = s => s.replace(/^./, c => c.toUpperCase()), p2 = n => String(n).padStart(2, '0');
const NM = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const soma = (m, n) => { const t = +m.slice(0, 4) * 12 + +m.slice(5) - 1 + n; return `${Math.floor(t / 12)}-${p2(t % 12 + 1)}`; }, ult = m => new Date(+m.slice(0, 4), +m.slice(5), 0).getDate(), agora = () => key().slice(0, 7);
// O desenho sai do que ela escreveu. A primeira regra que combina vale.
const REG = [[/\b(fotos?|fotografar)\b/, 'foto'], [/\b(financas|financeir)/, 'carteira'], [/\b(inscritos|youtube|visualizac)/, 'play'], [/\b(mandarim|china|chines|xangai)/, 'lanterna'], [/\b(ingles|idioma|b2|frances|espanhol)/, 'fala'], [/\b(python|programa|codigo)/, 'codigo'], [/\b(investi|patrimonio|render)/, 'grafico'], [/\b(emprego|vaga|contratad|promocao|morry)/, 'maleta'], [/\b(perder|emagrecer|kg|quilos?)\b/, 'peso'], [/\b(contar cada|gastar menos|economi|guardar dinheiro|reserva)/, 'pote'], [/^(conta (de|da) )?(agua|semae|saneamento)\b/, 'gota'], [/^(conta (de|da) )?(energia|luz|cpfl)\b/, 'raio'], [/\b(claro|vivo|tim|celular|internet|wi.?fi)\b/, 'tela'], [/\b(skin|scan ?care|pele|creme|hidratante|protetor|serum|rosto)/, 'creme'], [/\b(comoda|guarda.?roupa|gaveta|armario|movel|moveis)/, 'comoda'], [/\b(estante|prateleira)/, 'estante'], [/\bmala\b/, 'mala'], [/\b(unhas?|manicure|pedicure|esmalt)/, 'esmalte'], [/\b(dentista|dentes?|aparelho|ortodont)/, 'dente'], [/\b(anivers|niver\b|parabens|festa)/, 'bolo'], [/\b(muay|moai|boxe|luta|jiu)/, 'luva'], [/\b(academia|treino|treinar|musculacao|pilates|corrida|correr|caminhada|yoga)/, 'peso'], [/\b(gravar|gravacao|video|youtube|canal|shorts?|editar|edicao)/, 'camera'], [/\b(cabelo|cabeleireir|corte|salao|sobrancelha|depila|cilios)/, 'tesoura'], [/\b(faculdade|aula|prova|curso|estud|python|ingles|mandarim|escola)/, 'capelo'], [/\b(livros?|le|ler|leitura|paginas?)\b/, 'livro'], [/\b(remedio|comprimido|injecao|vacina|farmacia|mounjaro|monjaro)/, 'pilula'], [/\b(medic|consulta|exame|hospital|nutri|psicolog|terapia|dermat|gineco|fisio)/, 'saude'], [/\b(viagem|viajar|voo|aeroporto|praia|europa|embarque)/, 'aviao'], [/\b(igreja|missa|culto|terreiro|vela|guias?|orar|oracao|rezar|deus|medita)/, 'vela'], [/\b(banco|pagar|boleto|conta|salario|dinheiro|pix|cartao|fatura|imposto)/, 'nota'], [/\b(reuniao|cliente|entrevista|trabalho)/, 'pessoas'], [/\b(ligar|telefon|ligacao)/, 'fone'], [/\b(almoco|jantar|restaurante|pizz|cafe|comer|churrasco|lanche)/, 'prato'], [/\b(carro|mecanico|oficina|detran|ipva)/, 'carro'], [/\b(pet|veterinari|cachorr|gat[oa]s?\b|banho e tosa)/, 'pata'], [/\b(escrever|roteiro|anotar|curriculo)/, 'lapis'], [/\b(mercado|comprar|compras|shopping|roupa|loja)/, 'sacola'], [/\b(casa|faxina|limpar|limpeza|mudanca)/, 'casa'], [/\b(presente)/, 'presente'], [/\b(fechar a semana|planejar|organizar)/, 'lista']];
export const desenho = e => REG.find(([r]) => r.test(e.t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')))?.[1] || (e.fix ? 'nota' : '') || ({ esp: 'vela', fin: 'nota' }[e.a] || 'estrela');
// Tudo o que cai entre dois dias: o que ela anotou, as contas e o calendário do iPhone.
function periodo(de, ate) {
  const o = {}, poe = e => { (o[e.k] ||= []).push(e); };
  for (const e of lista('ev')) {
    if (e.rep) { for (let k = e.d > de ? e.d : de; k <= ate; k = mais(1, k)) if (e.rep.includes(wd(k))) poe({ ...e, k, ok: !!e.ok?.[k] }); }
    else if (e.d >= de && e.d <= ate) poe({ ...e, k: e.d, ok: !!e.ok?.[e.d] });
  }
  for (const e of [...G.aVencer(ate), ...CA.todos()]) if (e.k >= de && e.k <= ate) poe(e);
  for (const k in o) o[k].sort((a, b) => (a.h || '99') < (b.h || '99') ? -1 : 1);
  return o;
}
const doDia = k => periodo(k, k)[k] || [];
export function desenha() {
  const h = key(), m = mes ||= agora(), D = periodo(m + '-01', `${m}-${ult(m)}`), ini = (wd(m + '-01') + 6) % 7, nm = NM[+m.slice(5) - 1], ano = m.slice(0, 4) === h.slice(0, 4) ? '' : ' ' + m.slice(0, 4), st = (n, t, d, v) => `<button data-f="mes" data-i="${n}" aria-label="${t}" ${v ? '' : 'disabled'}><svg viewBox="0 0 24 24"><path d="${d}"/></svg></button>`;
  $('folhinha').innerHTML = `<div class="nv fm">${st(-1, 'Mês anterior', 'm14 6-6 6 6 6', m > soma(agora(), -2))}<button class="mm" data-f="agora" aria-label="${nm}${ano}. Voltar para este mês">${nm}${ano}</button>${st(1, 'Próximo mês', 'm10 6 6 6-6 6', m < soma(agora(), 11))}</div><div class="fx">${['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map(x => `<b aria-hidden="true">${x}</b>`).join('')}${'<i></i>'.repeat(ini)}${Array.from({ length: ult(m) }, (_, i) => {
    const k = `${m}-${p2(i + 1)}`, L = D[k] || [], I = [...new Set([...L.filter(e => !e.ok), ...L.filter(e => e.ok)].map(desenho))], so = I.length > 2 ? 1 : 2;
    return `<button data-f="dia" data-k="${k}" class="${k === h ? 'h' : ''}${k < h || (L.length && L.every(e => e.ok)) ? ' pa' : ''}" aria-label="${C(LD[wd(k)])}, dia ${i + 1}${L.length ? ': ' + U.esc(L.map(e => e.t).join(', ')) : ', livre'}"><span>${i + 1}</span><em>${I.slice(0, so).map(n => ic(n)).join('')}${I.length > 2 ? `+${I.length - 1}` : ''}</em></button>`;
  }).join('')}</div>`;
  if ($('fdl') && $('dlg').open) $('fdl').innerHTML = linhas($('fdl').dataset.k);
}
const linha = e => `<div class="ln ${e.ok ? 'ok' : ''}">${ic(desenho(e))}<button class="o" ${e.prox ? 'data-j="prox" data-i' : e.cal ? 'data-c="ver" data-i' : e.fix ? 'data-g="ev" data-i' : 'data-ev'}="${U.esc(e.id)}"><span class="tx">${U.esc(e.t)}</span><em>${[e.h, e.x || AR[e.a]].filter(Boolean).map(U.esc).join(', ')}</em></button>${e.cal || e.prox || e.fix ? '' : `<button class="ck" data-ok="${U.esc(e.id)}" data-k="${e.k}" aria-pressed="${!!e.ok}" aria-label="Marcar ${U.esc(e.t)}">${U.CIR}</button>`}</div>`;
const linhas = k => [...doDia(k), ...(k === key() ? MS.pedidos() : [])].map(linha).join('') || '<p class="vz">Nada marcado.</p>';
const titulo = k => `${C(LD[wd(k)])}, ${+k.slice(8)} de ${NM[+k.slice(5, 7) - 1].slice(0, 3)}`;
function dia(k) { U.abre(titulo(k), `<div id="fdl" data-k="${k}">${linhas(k)}</div><div class="li">${k >= key() ? `<button class="bt" data-f="novo" data-k="${k}">Anotar neste dia</button><button class="lk" data-sai>Fechar</button>` : '<button class="bt" data-sai>Fechar</button>'}</div>`); }
// ---------- o aviso de hoje ----------
// Abre quando ela entra. Espera até 20 segundos pelo que vem da nuvem e nunca passa por cima do que ela está fazendo.
let ate = 0, saiu = 0; const PULA = 'painel.avisou';
export const entrou = () => { ate = Date.now() + 20000; mes = ''; };
export const mostrou = () => hoje_;
export function aviso() {
  if (!ate || $('dlg').open) return; if (Date.now() > ate) { ate = 0; return; }
  const k = key(), L = doDia(k).filter(e => !e.ok), P = MS.pedidos(); if (!L.length && !P.length) return;
  if ([...document.querySelectorAll('input:not([type=file]),textarea')].some(i => i.offsetParent && (i.value || i === document.activeElement))) return;
  ate = 0; hoje_ = true;
  U.abre('Hoje', `<p>${L.length ? `${titulo(k)}. ${L.length === 1 ? 'Você tem 1 coisa marcada.' : `Você tem ${L.length} coisas marcadas.`}` : titulo(k)}</p><div id="fdl" data-k="${k}" style="margin-top:8px">${linhas(k)}</div><div class="li"><button class="bt" data-sai>Certo</button></div>`);
}
// A atualização automática recarrega a página: o aviso que ela já viu não aparece de novo por causa disso.
export const guardaVisto = () => { try { if (hoje_) sessionStorage.setItem(PULA, '1'); } catch {} };
export const jaViu = () => { try { const v = sessionStorage.getItem(PULA); sessionStorage.removeItem(PULA); return !!v; } catch { return false; } };
// Voltar ao painel depois de 10 minutos fora também é entrar.
export function voltou() { if (document.hidden) { saiu = Date.now(); return false; } const foi = saiu && Date.now() - saiu > 600000; saiu = 0; if (foi) entrou(); return !!foi; }
export function toque(D) {
  const a = D.f; if (a === 'mes') { mes = soma(mes, +D.i); desenha(); } else if (a === 'agora') { mes = agora(); desenha(); } else if (a === 'dia') dia(D.k);
}
// O dia que ela tocou entra na frase, a não ser que ela tenha escrito outro.
export const comDia = (t, k) => /(^|\s)dia\s+\d/i.test(t) ? t : `${t} dia ${+k.slice(8)} de ${NM[+k.slice(5, 7) - 1]}`;
export const nomeDia = titulo;
