# painel

Painel pessoal, para celular e computador. Site estático no GitHub Pages.

- Sem login, não aparece nada. Este repositório não guarda dados, nomes nem fotos.
- `js/nuvem.js`: conta e sincronização (Supabase, tabelas `painel_progress` e `painel_fotos`, protegidas por conta). Lê só os dias estudados dos outros apps, sem alterar nada neles.
- `js/estado.js`: o que fica salvo. `js/datas.js`: entende dia, hora e repetição. `js/app.js`: as telas.
- Sair da conta sobe tudo para a nuvem e depois apaga o que estava no aparelho.
- Letras: Inter e Playfair Display (SIL Open Font License).
