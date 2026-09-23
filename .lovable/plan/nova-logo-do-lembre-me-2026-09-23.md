# Nova logo do Lembre-me

## Objetivo
Substituir exclusivamente a marca atual pela identidade oficial da referência: um “L” contínuo, fluido e elegante em lilás/roxo, acompanhado por um coração pêssego, mantendo o restante do produto intacto.

## Implementação
- Criar um componente reutilizável de logo em SVG, com traçado nítido e proporcional, em duas composições:
  - símbolo isolado;
  - versão horizontal com símbolo e nome “Lembre-me”.
- Permitir uso sobre fundos claros e escuros por propriedades do mesmo componente, sem duplicar desenhos.
- Substituir o ícone genérico atual na Landing, autenticação e navegação interna pela nova logo.
- Manter a marca horizontal no desktop e garantir uma versão compacta, visível e sem cortes no cabeçalho das páginas internas no celular.
- Criar o favicon real a partir do símbolo isolado e atualizar a referência do navegador.
- Preservar textos, tipografia geral, paleta do aplicativo, estrutura, rotas e funcionalidades existentes.

## Verificação
- Conferir Landing, autenticação, Painel e uma página interna.
- Validar desktop, tablet e celular, incluindo proporção, nitidez, espaçamento, cortes e largura horizontal.
- Confirmar que não há erros visuais ou de console introduzidos.

## Fora do escopo
Nenhuma alteração em banco, autenticação, IA, notificações, cartões, pessoas, datas, regras de negócio, navegação ou layout geral.
