# Evolução visual das molduras dos cartões

## Objetivo
Tornar as quatro molduras claramente perceptíveis e distintas, preservando integralmente o editor, cores, modelos, campos, salvamento, persistência e compartilhamento atuais.

## Implementação
1. **Decorações reutilizáveis**
   - Evoluir somente a apresentação das molduras no componente compartilhado dos cartões.
   - Manter a área central limpa e concentrar os elementos nos cantos e bordas.
   - Usar desenhos vetoriais leves, responsivos e baseados na cor do texto para funcionar sobre todos os temas e cores livres.

2. **Quatro identidades visuais**
   - **Minimalista:** linhas duplas, cantos trabalhados e pequenos detalhes geométricos elegantes.
   - **Botânica:** ramos assimétricos com folhas maiores envolvendo parcialmente cantos e laterais.
   - **Afetiva:** composição equilibrada de corações, brilhos e traços delicados, sem aparência infantil.
   - **Festiva:** confetes, estrelas e serpentinas com maior movimento, claramente diferente da Afetiva.

3. **Miniaturas do seletor**
   - Reutilizar as mesmas identidades visuais em pequenas amostras dentro de cada opção.
   - Manter os nomes das molduras e o estado selecionado atuais.
   - Preservar a opção “Sem moldura” com uma amostra neutra.

4. **Verificação**
   - Conferir as cinco opções lado a lado no editor e a prévia ampliada de cada uma.
   - Validar desktop e celular, garantindo legibilidade da mensagem e ausência de sobreposição.
   - Confirmar que nenhuma lógica de cartão ou outra área foi alterada.

## Fora do escopo
Banco de dados, propriedades salvas, cores, modelos, campos, autenticação, notificações, criação, edição, salvamento e compartilhamento.
