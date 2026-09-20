# Correções no fluxo de cartões e datas

## Objetivo
Corrigir somente os quatro pontos solicitados, preservando os cartões e dados existentes, as demais molduras e toda a identidade visual atual.

## Implementação
1. **Moldura Minimalista responsiva**
   - Ajustar apenas a Minimalista para que a borda acompanhe a altura real do cartão.
   - Reservar uma área interna segura para título, mensagem e rodapé, sem corte, rolagem interna ou redução excessiva do texto.
   - Manter Botânica, Afetiva e Festiva visualmente inalteradas.

2. **Miniaturas fiéis das molduras**
   - Exibir cada opção sobre uma amostra visual própria, com cores de fundo variadas e o mesmo desenho usado no cartão.
   - Tornar “Sem moldura”, Minimalista, Botânica, Afetiva e Festiva distinguíveis antes da seleção.
   - Preservar o destaque da opção selecionada.

3. **Visualização após criar pela página Mensagens**
   - Fazer o salvamento do cartão devolver o cartão recém-criado ao fluxo de origem.
   - Após criar pela página Mensagens, mostrar imediatamente uma visualização completa com ações para compartilhar, editar e voltar à mensagem.
   - Manter a página Cartões como biblioteca e preservar o salvamento normal.

4. **Pessoa obrigatória em datas e cartões**
   - Remover “Sem pessoa específica” dos dois formulários e validar a associação antes de salvar.
   - Permitir escolher uma pessoa existente ou abrir o cadastro reutilizável de nova pessoa no próprio fluxo; ao concluir, selecionar automaticamente a pessoa criada.
   - Não alterar registros antigos sem pessoa nem remover dados existentes.

## Verificação
- Testar mensagens curtas e longas com a moldura Minimalista.
- Conferir as cinco miniaturas e o estado selecionado em desktop e celular.
- Criar um cartão a partir de uma mensagem, compartilhar, editar e voltar.
- Confirmar que novas datas e cartões exigem pessoa e aceitam pessoa recém-cadastrada.
- Confirmar que cartões antigos e as outras três molduras continuam funcionando.
