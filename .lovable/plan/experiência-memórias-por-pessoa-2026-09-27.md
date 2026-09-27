# Experiência “Memórias por pessoa”

## Objetivo
Evoluir somente a seção de Memórias já existente no perfil da pessoa, preservando banco, segurança, armazenamento, autenticação e CRUD atuais.

## Interface
- Renomear a seção para **Memórias**, com a frase “Momentos que vale a pena guardar.” e o botão principal **+ Nova memória**.
- Exibir uma grade responsiva com cartões de aspecto estável, foto em destaque, título, data, local e prévia curta da legenda.
- Criar uma composição elegante em lilás e pêssego para memórias sem foto, sem aparência de conteúdo ausente.
- Tornar o cartão inteiro acessível por clique e teclado para abrir a memória.
- Abrir uma visualização detalhada com foto em destaque, título, data, local, evento, legenda completa e ações de editar e excluir.
- Exibir estado vazio acolhedor com o nome da pessoa e ação **+ Criar primeira memória**.

## Comportamento
- Reutilizar o formulário atual para criação e edição.
- Reutilizar a confirmação e a rotina atuais de exclusão, fechando a visualização detalhada antes da confirmação.
- Manter a atualização automática da grade após criar, editar ou excluir.
- Não criar página geral, feed, compartilhamento, reações, comentários, IA ou qualquer alteração fora do perfil da pessoa.

## Detalhes técnicos
- Alterar apenas componentes de apresentação ligados ao perfil e à foto da memória.
- Usar os tokens visuais e componentes existentes; nenhum novo campo, tabela, regra de acesso ou fluxo de autenticação.
- Preservar o armazenamento privado e as URLs temporárias das fotos.
- Garantir uma ou duas colunas no celular conforme a largura disponível, aumentando para mais colunas em telas maiores, sem cortes ou rolagem horizontal.

## Verificação
- Conferir estados sem memória, com uma memória e com várias memórias.
- Testar abertura detalhada, criação, edição, exclusão e atualização da lista.
- Validar memórias com e sem foto.
- Verificar desktop, tablet e celular, além de erros de execução e compilação.
