# Arquitetura de planos FREE e PREMIUM

## Objetivo
Criar uma fonte segura e reutilizável para identificar o plano do usuário e controlar permissões, sem checkout, cobrança, mudanças visuais ou alterações na autenticação.

## Implementação

1. **Fortalecer o plano no banco**
   - Manter `free` como padrão para usuários novos e atuais.
   - Restringir os valores de plano a `free` e `premium`.
   - Impedir que uma pessoa altere o próprio plano por requisição direta; o aplicativo continuará podendo atualizar apenas os campos comuns do perfil.
   - Criar funções autenticadas para consultar o plano e verificar permissões sem confiar em valores enviados pela interface.

2. **Centralizar as permissões**
   - Criar um catálogo único dos recursos FREE/PREMIUM e uma camada compartilhada que exponha `isPremium`, `canUseFeature` e `canCreatePerson`.
   - Incluir no catálogo os recursos futuros citados no briefing, sem implementar esses recursos nem ativar novas restrições sobre Memórias ou cartões já existentes.
   - Usar o banco como fonte de verdade; a interface apenas apresenta o resultado.

3. **Aplicar o limite de pessoas**
   - Proteger toda criação de pessoa no banco com limite de 10 para FREE e ilimitado para PREMIUM, cobrindo também tentativas diretas.
   - Reutilizar a verificação nos dois fluxos atuais de cadastro: Pessoas e “Lembre-me de uma data”, incluindo a criação de pessoa iniciada pelo cartão.
   - Mostrar uma mensagem amigável ao atingir o limite e encaminhar para a página Premium, sem iniciar pagamento.
   - Preservar edição e exclusão de pessoas existentes.

4. **Refletir o plano atual**
   - Fazer a página Premium identificar corretamente o plano atual, removendo o estado fixo atual.
   - Manter o botão Premium apenas como aviso de indisponibilidade de cobrança.
   - Não alterar identidade visual, textos comerciais além do necessário ou navegação.

5. **Preservar recursos existentes**
   - Memórias continuará funcionando para todos nesta etapa; apenas ficará registrada no catálogo como recurso Premium futuro.
   - Cores personalizadas, modelos e molduras atuais dos cartões continuarão funcionando; a arquitetura permitirá classificar novas opções Premium depois.
   - Datas, lembretes, mensagens, compartilhamento, login e Google Login não serão modificados.

## Validação
- Confirmar plano FREE padrão e impossibilidade de autoelevação para PREMIUM.
- Confirmar que FREE pode chegar a 10 pessoas e que a 11ª é bloqueada no banco e nos três pontos de entrada.
- Confirmar que a regra permite pessoas ilimitadas quando o plano consultado é PREMIUM, sem criar assinatura falsa nem manter alterações de teste.
- Confirmar que verificações de recurso Premium retornam bloqueado para FREE e autorizado para PREMIUM.
- Exercitar edição de pessoa, criação rápida de data, cartões e Memórias para garantir que continuam funcionando.
- Verificar interface em desktop e mobile e confirmar compilação sem erros.

## Detalhes técnicos
- Mudança aditiva via migration, preservando as políticas RLS existentes.
- Funções de verificação com permissões mínimas e plano derivado exclusivamente do usuário autenticado.
- Trigger de inserção em `people` para impedir contorno da interface.
- Tipos e utilitário compartilhado para evitar regras duplicadas nos componentes.
- Registro da decisão arquitetural no guia técnico do projeto.
