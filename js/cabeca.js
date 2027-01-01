// A Cabeça: o que ela solta sobe em balõezinhos, cada um com o desenho do assunto.
import { lista } from './estado.js?v=36';
import { arte } from './icones.js?v=36';
import { desenho } from './folhinha.js?v=36';
const $ = i => document.getElementById(i), LUG = [[96, 30, 15], [62, 24, 13], [126, 48, 13], [36, 44, 11], [132, 18, 10], [80, 6, 9], [20, 20, 8]], COR = ['#F6D3D6', '#F3E8D2', '#DCEADF', '#E4DEF0', '#F6E3DC'];
const cabeca = L => `<svg class="cbs" viewBox="0 -6 152 172" aria-hidden="true"><g transform="translate(6 50) scale(5.200)"><path class="tnt" transform="translate(.8 .6)" d="M9.500 21.500v-3.500H8a2.500 2.500 0 0 1-2.500-2.500V13L4 12l1.600-3A7 7 0 1 1 17 14.700v6.800z"/><path d="M9.500 21.500v-3.500H8a2.500 2.500 0 0 1-2.500-2.500V13L4 12l1.600-3A7 7 0 1 1 17 14.700v6.800" fill="none" stroke="#141313" stroke-width=".4"/><path d="M12.300 5.500c-2.500 0-3.300 1.800-2.300 3s3.200.4 3-1.200c-.1-1-1.300-1.100-1.700-.4" fill="none" stroke="#A84355" stroke-width=".35"/></g>${LUG.slice(0, Math.min(L.length, 7)).map(([x, y, r], i) => `<g><circle cx="${x}" cy="${y}" r="${r}" fill="${COR[i % 5]}"/>${r > 9 ? `<svg x="${x - r * .6}" y="${y - r * .6}" width="${r * 1.2}" height="${r * 1.2}" viewBox="0 0 24 24">${arte(desenho(L[i])).replace(/<\/?svg[^>]*>/g, '')}</svg>` : ''}</g>`).join('')}</svg>`;
const DEST = [['agenda', 'tem dia', 'agenda', 'pes'], ['nota', 'tem valor', 'Grana', 'fin'], ['livro', 'páginas', 'leitura', 'pro'], ['lampada', 'o resto', 'fica aqui', 'esp']];
export function desenha(AR, esc) {
  const L = lista('cab').reverse(), n = L.length;
  $('cb-t').textContent = !n ? 'tudo leve' : n === 1 ? 'uma ideia solta' : `${n} ideias soltas`; $('cb-c').innerHTML = cabeca(L);
  $('cb-d').innerHTML = DEST.map(([d, a, b, c]) => `<div><i class="stk t-${c}">${arte(d)}</i><b>${a}</b><em>${b}</em></div>`).join('');
  $('cols').hidden = !n; $('cb-h').hidden = !n;
  $('cols').innerHTML = L.map(c => `<button class="id a-${c.a}" data-mv="${esc(c.id)}">${arte(desenho(c))}<span>${esc(c.t)}</span><em>${c.a === 'dia' ? 'Um dia' : AR[c.a]}</em></button>`).join('');
}
