# Corrigir o retorno do login com Google

## Causa encontrada
O retorno do Google chega à página inicial com `#access_token` e `refresh_token`, mas essa página não usa o cliente de autenticação. Como o cliente é criado sob demanda apenas em páginas que o importam, o mecanismo nativo que detecta a sessão na URL nunca inicia nesse retorno. O fragmento não é consumido, a sessão não é persistida e a pessoa permanece como visitante.

## Alteração mínima
- Inicializar o cliente de autenticação uma única vez no componente raiz do navegador.
- Aguardar o processamento nativo do fragmento OAuth e, quando houver sessão, encaminhar da página inicial para `/painel`.
- Não criar um segundo mecanismo de autenticação e não manipular tokens manualmente.
- Preservar o login por e-mail, o listener atual, a persistência, o logout e a proteção das páginas autenticadas.

## Validação
- Confirmar que o projeto compila.
- Testar login por e-mail, persistência após atualização, logout e acesso protegido.
- Validar o retorno OAuth sem registrar ou exibir tokens.
- Não alterar configurações externas, secrets, banco, regras de acesso ou arquivos autogerados.
