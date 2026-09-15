import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, Bookmark, CalendarDays, History, Mail, Sparkles, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lembre-me — nunca esqueça uma data especial" },
      {
        name: "description",
        content:
          "Guarde datas importantes, receba lembretes e crie mensagens e cartões personalizados para quem você ama.",
      },
      { property: "og:title", content: "Lembre-me — nunca esqueça uma data especial" },
      {
        property: "og:description",
        content:
          "Lembretes de aniversários e datas especiais, mensagens personalizadas e cartões para compartilhar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  {
    icon: Users,
    title: "Perfis detalhados",
    text: "Gostos, hobbies, cores favoritas e tamanho de roupa — tudo num lugar só.",
  },
  {
    icon: CalendarDays,
    title: "Datas que importam",
    text: "Aniversários, casamentos e conquistas com repetição anual automática.",
  },
  {
    icon: Bell,
    title: "Lembretes na hora certa",
    text: "Escolha quantos dias antes quer ser avisado dentro do app.",
  },
  {
    icon: Sparkles,
    title: "Mensagens personalizadas",
    text: "Textos criados com base no perfil da pessoa e no tom que você escolher.",
  },
  {
    icon: Mail,
    title: "Cartões para compartilhar",
    text: "Monte um cartão bonito e envie por link para quem quiser.",
  },
  {
    icon: History,
    title: "Histórico completo",
    text: "Guarde suas mensagens favoritas e reutilize quando precisar.",
  },
];

function Landing() {
  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-brand-soft text-landing-body">
      <div aria-hidden className="landing-orbit landing-orbit--right" />
      <div aria-hidden className="landing-orbit landing-orbit--lower" />
      <p aria-hidden className="landing-note landing-note--left">
        Pequenos lembretes,<br />grandes conexões.
      </p>
      <p aria-hidden className="landing-note landing-note--right">
        Mais memórias<br />para um presente<br />mais leve.
      </p>
      <div aria-hidden className="landing-sprig">
        <span />
        <span />
        <span />
        <span />
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-6 md:py-7">
        <div className="flex items-center gap-2">
          <span className="flex size-10 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-sm shadow-primary/25">
            <Bookmark className="size-5" aria-hidden />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-landing-heading">Lembre-me</span>
        </div>
        <Button asChild variant="ghost">
          <Link to="/auth">Entrar</Link>
        </Button>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-20">
        <section className="relative py-14 text-center md:py-24">
          <div className="pointer-events-none absolute inset-x-0 top-12 -z-10 mx-auto h-64 max-w-2xl rounded-full bg-brand-lilac/20 blur-3xl" />
          <div className="pointer-events-none absolute right-[12%] bottom-6 -z-10 size-28 rounded-full bg-brand-peach/15 blur-3xl" />
          <p className="mx-auto mb-6 w-fit rounded-full border border-primary/8 bg-card/55 px-4 py-1.5 text-xs font-medium tracking-[0.14em] text-landing-muted uppercase shadow-sm">
            Memória em movimento
          </p>
          <h1 className="mx-auto max-w-3xl font-display text-4xl leading-[1.07] font-medium tracking-[-0.045em] md:text-6xl">
            <span className="text-brand-title">Lembre de quem importa.</span>
          </h1>
          <p className="mx-auto mt-7 max-w-xl text-xl leading-snug font-normal text-landing-body italic md:text-2xl">
            Porque lembrar também é uma forma de cuidar.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="bg-brand-gradient text-white hover:opacity-90">
              <Link to="/auth">Começar de graça</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="#como-funciona">Ver como funciona</a>
            </Button>
          </div>
        </section>

        <section aria-label="Demonstração" className="mx-auto max-w-3xl">
          <div className="overflow-hidden rounded-3xl border border-border/90 bg-card/90 shadow-2xl shadow-primary/8 backdrop-blur">
            <div className="flex items-center justify-between border-b border-border/70 px-5 py-4">
              <div>
                <p className="text-xs font-bold tracking-[0.12em] text-landing-muted uppercase">Visão geral</p>
                <p className="mt-1 font-display text-lg font-bold text-landing-heading">Próximos momentos</p>
              </div>
              <span className="rounded-lg bg-secondary px-3 py-1.5 text-xs font-bold text-landing-heading">Setembro</span>
            </div>
            <div className="grid gap-5 p-5 md:grid-cols-[1.15fr_0.85fr]">
              <div>
                <ul className="mt-4 space-y-3">
                  {[
                    { name: "Aniversário da Maria", when: "Em 3 dias", type: "AN" },
                    { name: "Casamento do João e Ana", when: "Em 12 dias", type: "CS" },
                    { name: "Formatura da Bia", when: "Em 28 dias", type: "FR" },
                  ].map((item) => (
                    <li
                      key={item.name}
                      className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/45 px-4 py-3"
                    >
                      <span className="flex items-center gap-3 text-sm font-semibold">
                        <span aria-hidden className="flex size-9 items-center justify-center rounded-lg bg-secondary text-[10px] font-extrabold tracking-wide text-primary">
                          {item.type}
                        </span>
                        {item.name}
                      </span>
                      <span className="rounded-md bg-accent px-2 py-1 text-xs font-bold text-accent-foreground">
                        {item.when}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="relative overflow-hidden rounded-2xl bg-brand-gradient p-5 text-white shadow-lg shadow-primary/15">
                <p className="relative z-10 text-xs font-bold tracking-[0.12em] uppercase opacity-75">Mensagem sugerida</p>
                <p className="relative z-10 mt-3 text-sm leading-relaxed">
                  Maria, que este novo ano seja tão doce quanto o chocolate que você adora e tão leve
                  quanto suas manhãs de corrida. Feliz aniversário!
                </p>
                <div className="relative z-10 mt-5 h-1.5 w-20 rounded-full bg-brand-peach" />
                <div aria-hidden className="landing-card-sprig">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="como-funciona" className="scroll-mt-8 pt-24">
          <h2 className="text-center font-display text-3xl font-bold text-landing-heading">Tudo o que importa, no tempo certo</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <article key={f.title} className="rounded-2xl border border-border/80 bg-card/80 p-6 shadow-sm transition-shadow hover:shadow-md">
                <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
                  <f.icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-landing-heading">{f.title}</h3>
                <p className="mt-1.5 text-sm text-landing-muted">{f.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-20 rounded-3xl bg-brand-gradient px-6 py-12 text-center text-white shadow-xl shadow-primary/15">
          <h2 className="font-display text-3xl font-bold">Organize seus próximos momentos</h2>
          <p className="mx-auto mt-3 max-w-md text-sm opacity-95">
            Cadastre as pessoas queridas, guarde as datas e deixe o Lembre-me cuidar do resto.
          </p>
          <Button asChild size="lg" variant="secondary" className="mt-7">
            <Link to="/auth">Criar minha conta</Link>
          </Button>
        </section>
      </main>

      <footer className="relative z-10 border-t border-border/60 px-5 py-8 text-center text-xs text-landing-muted">
        Lembre-me — feito para quem gosta de cuidar das pessoas.
      </footer>
    </div>
  );
}
