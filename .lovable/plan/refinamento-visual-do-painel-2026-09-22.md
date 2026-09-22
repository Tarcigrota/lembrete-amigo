# Refinamento visual do Painel

## Objetivo
Fazer o Painel parecer uma continuação natural da página inicial, mantendo todas as funções e fluxos atuais intactos.

## Alterações
- Deixar o cabeçalho mais leve e acolhedor, com melhor hierarquia entre título e texto de apoio.
- Destacar “Lembre-me de uma data” como a principal ação do Painel, usando a linguagem lilás e pêssego existente.
- Suavizar os três resumos, reduzindo bordas e sombras e diferenciando-os com detalhes discretos de cor.
- Transformar a lista de próximas datas em uma composição mais leve e contínua, destacando pessoa, ocasião e contagem regressiva sem excesso de caixas.
- Refinar a área de lembretes ativos para manter destaque sem competir com o conteúdo principal.
- Preservar o comportamento atual em celular e desktop.

## Escopo técnico
- Alterar somente a apresentação em `src/routes/_authenticated/painel.tsx` e, se necessário, classes visuais do cabeçalho compartilhado em `src/components/AppShell.tsx` de modo restrito ao Painel.
- Reutilizar tokens, componentes e estilos existentes; não criar novas funções, consultas ou regras.
- Não alterar banco, autenticação, notificações, rotas, página inicial ou demais telas.
- Verificar o Painel em desktop e celular após os ajustes.
