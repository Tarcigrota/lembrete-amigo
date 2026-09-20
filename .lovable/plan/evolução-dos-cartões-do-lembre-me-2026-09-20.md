# Evolução dos cartões do Lembre-me

## Objetivo
Ampliar somente a experiência de cartões, preservando criação, edição, salvamento e compartilhamento atuais. Cartões antigos continuarão usando o tema existente, sem moldura e sem modelo.

## Implementação

1. **Estrutura compatível no banco**
   - Adicionar às linhas de cartões três campos opcionais: cor personalizada, moldura e identificador do modelo inicial.
   - Usar uma migração apenas aditiva, sem alterar dados, políticas de acesso ou registros atuais.
   - Atualizar os tipos usados pelo aplicativo e a leitura segura do cartão compartilhado para incluir somente essas novas propriedades visuais.

2. **Configuração reutilizável de cartões**
   - Centralizar em um módulo próprio as 4 molduras e a biblioteca inicial de modelos.
   - Molduras: **Minimalista**, **Botânica**, **Afetiva** e **Festiva**, além de **Sem moldura**.
   - Modelos iniciais, em quantidade enxuta, distribuídos entre: Aniversário, Carinho e amizade, Comemoração, Agradecimento e Datas especiais.
   - Cada modelo definirá apenas um ponto de partida editável: título, mensagem, tema/cor e moldura. A estrutura já terá um identificador opcional para futura diferenciação de catálogo, sem implementar recursos Pró.

3. **Renderização única do cartão**
   - Criar uma apresentação reutilizável para garantir que prévia, listagem e página compartilhada exibam a mesma cor e moldura.
   - Manter os temas atuais como estão.
   - Quando houver cor personalizada, ela terá prioridade visual; ao escolher novamente um tema predefinido, a cor personalizada será desativada.
   - As quatro molduras serão feitas com decoração leve e responsiva, sem upload e sem poluir o cartão.

4. **Criação e edição**
   - Acrescentar ao diálogo atual uma biblioteca compacta de modelos, os temas existentes, a opção **Escolher uma cor** com seletor nativo estilizado e a escolha visual das molduras.
   - Aplicar todas as escolhas imediatamente na prévia.
   - Selecionar um modelo preencherá a composição inicial, mas título, mensagem, cor e moldura continuarão totalmente editáveis.
   - Ao editar, restaurar exatamente a cor e a moldura salvas.

5. **Compatibilidade e verificação**
   - Confirmar cartões antigos, temas atuais, novos cartões e cartões compartilhados.
   - Testar criação, edição e persistência de cor/moldura/modelo, incluindo independência entre cor e moldura.
   - Verificar desktop e celular, além da compilação automática do projeto.

## Fora do escopo
Nenhuma mudança em landing page, identidade visual global, autenticação, notificações, IA, pagamentos, envio automático, regras de acesso ou outras áreas do aplicativo.
