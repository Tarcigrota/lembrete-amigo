# Primeiro núcleo de Memórias

## Objetivo
Criar o cadastro privado de Memórias, vinculado obrigatoriamente a uma pessoa, sem criar página geral, feed, compartilhamento, retrospectivas, IA ou recursos Premium.

## Experiência
- Adicionar no perfil da pessoa um botão **Nova memória** e uma seção compacta **Memórias com esta pessoa**.
- A seção exibirá somente as memórias daquela pessoa e permitirá **editar** e **excluir** cada registro.
- O formulário reutilizável permitirá selecionar uma pessoa existente e mostrará nome e foto quando disponível.
- Quando não houver pessoas cadastradas, orientar o usuário a cadastrar uma pessoa primeiro, sem abrir cadastro de pessoa dentro desse fluxo.
- Campos: foto com prévia/substituir/remover, título obrigatório, data, local, evento com opções e valor “Outro”, e legenda livre.
- Manter o visual atual e adaptar o formulário e as fotos para celular, tablet e desktop sem overflow.

## Banco e segurança
- Criar `public.memories` com `id`, `user_id`, `person_id`, `photo`, `title`, `date`, `location`, `event`, `caption`, `created_at` e `updated_at`.
- Tornar `user_id`, `person_id`, `title` e `date` obrigatórios; relacionar `person_id` a `people.id` com exclusão em cascata.
- Conceder acesso somente a usuários autenticados e serviço interno; ativar RLS com operações limitadas ao proprietário.
- Adicionar validação no banco para garantir que a pessoa vinculada pertence ao mesmo usuário da memória.
- Reutilizar o gatilho existente de atualização de `updated_at` e criar índices por usuário e pessoa.
- Criar um bucket privado `memory-photos`, com acesso restrito à pasta do próprio usuário, seguindo o padrão das fotos de pessoas.

## Implementação técnica
- Criar funções reutilizáveis de upload, URL temporária e remoção de fotos de memórias, sem base64.
- Criar tipo e consultas de memórias no acesso a dados existente.
- Criar um formulário/modal reutilizável para criação e edição, com validação de tamanho e conteúdo dos campos no cliente e limites equivalentes no banco.
- Integrar a listagem compacta e a confirmação de exclusão ao perfil da pessoa.
- Adicionar metadados próprios à rota de perfil alterada, sem mudar navegação, autenticação ou outras áreas.

## Verificação
- Testar criação, edição, exclusão e persistência após recarregar.
- Testar upload, substituição e remoção da foto, incluindo limpeza da foto ao excluir a memória.
- Confirmar isolamento entre usuários e bloqueio de vínculo com pessoa de outro usuário.
- Validar o fluxo autenticado em desktop e mobile, sem erros ou overflow.
