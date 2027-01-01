# painel

Painel pessoal, para celular e computador. Site estático no GitHub Pages.

- Sem login, não aparece nada. Este repositório não guarda dados, nomes nem fotos.
- `js/nuvem.js`: conta e sincronização (Supabase, tabelas `painel_progress` e `painel_fotos`, protegidas por conta). Lê só os dias estudados dos outros apps, sem alterar nada neles.
- `js/estado.js`: o que fica salvo. `js/datas.js`: entende dia, hora e repetição. `js/app.js`: as telas.
- Sair da conta sobe tudo para a nuvem e depois apaga o que estava no aparelho.
- `js/fin.js`: motor das finanças (saldos, faturas, parcelas, recorrências, dívidas, projeção), sem tela. `js/grana.js`: a frente da Grana e os lançamentos. `js/financas.js`: contas, cartões, cofres, dívidas, orçamento, planos e relatórios. `js/fatura.js`: transforma o print da fatura em compras, para ela conferir. `js/dinheiro.js`: entende o que foi dito ou fotografado. `js/livros.js`: a estante. `js/meses.js`: as doze revistas do ano.
- `leitor/`: Tesseract.js (Apache 2.0), lê comprovantes no próprio aparelho, sem enviar a imagem.
- Letras: Inter, Playfair Display e La Belle Aurore (SIL Open Font License).

## Calendário do iPhone
O painel lê uma agenda pública do iCloud ou o endereço secreto do Google Agenda. O link fica criptografado no cofre do Supabase (funções `painel_agenda_*`), nunca aqui nem no aparelho.
