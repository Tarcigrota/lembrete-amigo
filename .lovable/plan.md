# Recursos Premium dos cartões

## Objetivo
Expandir o editor atual com cores, modelos, fotos e ornamentos Premium usando a arquitetura de planos já existente, sem checkout, preços, mudanças na autenticação ou regressões nos cartões Free.

## Implementação

1. **Evoluir os dados sem quebrar cartões existentes**
   - Adicionar ao cartão apenas os campos necessários para composição Premium e ornamentos.
   - Criar uma relação própria e ordenada para até quatro fotos por cartão, vinculada ao dono e ao cartão.
   - Manter os campos atuais de cor, modelo e moldura compatíveis; cartões antigos continuam abrindo e preservando sua aparência.
   - Tratar personalizações Premium já salvas como legado: continuam visíveis e editáveis sem serem apagadas, mas novas ativações dependem do plano.

2. **Proteger as operações no banco**
   - Reutilizar `profiles.plan` e as funções de permissão existentes; ampliar somente o catálogo para ornamentos Premium.
   - Validar no banco tentativas de salvar cor Premium, nova cor personalizada, modelo Premium, fotos, múltiplas fotos e ornamentos.
   - Aplicar RLS por proprietário às fotos dos cartões e validar que o cartão pertence ao mesmo usuário.
   - Limitar a quatro fotos e impedir duplicação de posições, inclusive em chamadas diretas.

3. **Armazenar fotos com privacidade**
   - Criar um bucket privado específico para fotos de cartões, com caminhos isolados por usuário e políticas de upload, leitura e exclusão pelo proprietário.
   - Reutilizar o padrão atual de upload seguro, URLs temporárias, substituição e remoção; não usar base64 nem bucket público.
   - No cartão compartilhado, entregar somente URLs temporárias das fotos daquele `share_slug`, sem liberar listagem do bucket ou outros arquivos.

4. **Ampliar o catálogo visual**
   - Preservar todas as cores, molduras e cinco modelos gratuitos atuais.
   - Adicionar uma paleta Premium sóbria e afetiva, separada e identificada.
   - Adicionar uma pequena coleção de modelos Premium com composição, paleta, moldura, ornamentos e capacidade de uma a quatro fotos predefinidas.
   - Adicionar uma biblioteca curta de ornamentos elegantes em posições fixas: brilhos, corações, folhas, estrelas, festa e linhas.

5. **Atualizar o editor existente**
   - Usar a consulta central de permissões para distinguir Free e Premium, sem nova lógica de planos.
   - Manter recursos Premium visíveis com cadeado para Free; ao clicar, mostrar mensagem amigável e link para conhecer o Premium, sem cobrança.
   - Para Premium, permitir seleção de cores, cor livre, modelos exclusivos, upload/remoção de fotos, ordem simples e ornamentos.
   - Aplicar imediatamente todas as escolhas à prévia e restaurá-las ao editar.
   - Manter pessoa, título, mensagem, molduras atuais, compartilhamento e fluxo vindo de Mensagens inalterados.

6. **Renderizar e compartilhar**
   - Evoluir a prévia para composições controladas de uma foto principal, duas lado a lado, três em composição e quatro em grade.
   - Renderizar ornamentos em posições predefinidas, sem arrastar, girar ou redimensionar.
   - Reutilizar a mesma renderização na biblioteca, no editor, na confirmação após criação e no link compartilhado.
   - Garantir imagens sem deformação e sem overflow em desktop, tablet e mobile.

## Validação
- Free: recursos atuais funcionam; Premium aparece bloqueado; tentativas diretas são recusadas; cartão antigo personalizado permanece intacto.
- Premium: criar e editar com cada cor/modelo, uma a quatro fotos e ornamentos; fechar e reabrir preserva tudo.
- Fotos: upload, substituição, remoção individual, ordenação, limpeza ao excluir cartão e acesso privado por usuário.
- Compartilhamento: cartão com e sem fotos abre pelo link; apenas os arquivos daquele cartão recebem acesso temporário.
- Regressão: criar, editar, excluir e compartilhar cartões gratuitos; fluxo vindo de Mensagens; desktop e mobile.

## Detalhes técnicos
- Migração aditiva, sem remoção ou renomeação de colunas.
- Nova tabela de fotos com `GRANT`, RLS, índices e vínculos compostos de propriedade; gatilhos validam recursos Premium no backend.
- Bucket privado e políticas restritas ao primeiro segmento do caminho, igual ao usuário autenticado.
- O catálogo visual continuará em código; o banco guarda apenas IDs, ordem e configurações escolhidas.
- O acesso público por link continua limitado à função atual de cartão compartilhado, ampliada para gerar URLs curtas e temporárias somente das fotos relacionadas.
