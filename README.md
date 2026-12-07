# Lembre-me

**Nunca mais esqueça uma data importante de quem você gosta.**

> Projeto do [TEMPO+](https://tempomais.com.br) — Mais tempo para o que importa.

---

## O problema

O aniversário da amiga passou. A data do casamento do irmão você lembrou no dia seguinte.

E, quando lembra a tempo, falta a mensagem certa: sai um "parabéns, tudo de bom" igual ao de todo mundo.

## A solução

Um app que guarda as pessoas e as datas que importam, avisa antes e ajuda a escrever:

- **Pessoas** — perfil de cada pessoa, com relação, gostos e detalhes que você quer lembrar.
- **Datas** — aniversários e datas especiais em calendário e em lista.
- **Painel** — as próximas datas em destaque, com lembretes dentro do app.
- **Mensagens com IA** — o app sugere uma mensagem pensada para aquela pessoa. Você edita, copia e guarda no histórico.
- **Cartões digitais** — crie um cartão com tema e cores e envie por link. Quem recebe abre no celular, sem precisar de conta.
- **Memórias** — guarde fotos e momentos para usar nas próximas mensagens.

O app tem um plano gratuito, com até 10 pessoas, e uma tela de plano Premium. **O pagamento ainda não está ativo.**

## O que muda na rotina

- Você fica sabendo da data antes, não depois.
- A mensagem sai pessoal, não genérica.
- Em vez de procurar um cartão pronto, você envia um link em poucos minutos.

## Privacidade

- Cada pessoa só vê os próprios contatos, datas, mensagens e fotos. Essa regra é aplicada pelo banco de dados, não só pela tela.
- Um cartão só pode ser aberto por quem recebe o link dele.

---

## Por dentro (para quem é da área)

| Parte | Como foi feito |
|---|---|
| Interface | React + TypeScript, TanStack Start/Router, Tailwind CSS e componentes shadcn/ui; mobile first |
| Login e banco | Supabase (Auth + Postgres + Storage), com segurança por linha (RLS) em todas as tabelas |
| Mensagens | IA generativa (Gemini) chamada pelo servidor, nunca direto do navegador |
| Cartões | Página pública por link único e difícil de adivinhar |
| Desenvolvimento | Construído com apoio de IA (Lovable), com revisão e ajustes de regras de acesso |

### Rodar localmente

```sh
npm install
npm run dev
```

Você vai precisar de um projeto Supabase próprio. Crie as tabelas com os arquivos em `supabase/migrations` e preencha as variáveis de ambiente com a URL e a chave publicável do seu projeto.

---

Feito por **Tarci Grota** · [TEMPO+](https://tempomais.com.br) · [@tempomais.studio](https://instagram.com/tempomais.studio)

Quer um app assim para o seu negócio? Fale com a gente pelo site.
