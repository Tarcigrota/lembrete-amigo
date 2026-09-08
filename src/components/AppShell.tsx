import { Link, useRouter } from "@tanstack/react-router";
import {
  Bell,
  CalendarHeart,
  Crown,
  Heart,
  LayoutDashboard,
  LogOut,
  Mail,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

const NAV = [
  { to: "/painel", label: "Painel", icon: LayoutDashboard, mobile: true },
  { to: "/pessoas", label: "Pessoas", icon: Users, mobile: true },
  { to: "/datas", label: "Datas", icon: CalendarHeart, mobile: true },
  { to: "/mensagens", label: "Mensagens", icon: Sparkles, mobile: true },
  { to: "/cartoes", label: "Cartões", icon: Mail, mobile: false },
  { to: "/notificacoes", label: "Lembretes", icon: Bell, mobile: false },
  { to: "/perfil", label: "Perfil", icon: User, mobile: true },
  { to: "/premium", label: "Premium", icon: Crown, mobile: false },
] as const;

export function AppShell({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    router.navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-brand-soft">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2"
      >
        Pular para o conteúdo
      </a>

      <div className="mx-auto flex w-full max-w-7xl">
        {/* Sidebar desktop */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border/60 bg-card/70 px-4 py-6 backdrop-blur md:flex">
          <Link to="/painel" className="mb-8 flex items-center gap-2 px-2">
            <span className="flex size-9 items-center justify-center rounded-2xl bg-brand-gradient text-white">
              <Heart className="size-5" aria-hidden />
            </span>
            <span className="font-display text-xl font-semibold">Lembre-me</span>
          </Link>
          <nav aria-label="Navegação principal" className="flex flex-1 flex-col gap-1">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground"
                activeProps={{ className: "bg-secondary text-secondary-foreground" }}
              >
                <item.icon className="size-4.5" aria-hidden />
                {item.label}
              </Link>
            ))}
          </nav>
          <button
            onClick={signOut}
            className="mt-4 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground"
          >
            <LogOut className="size-4.5" aria-hidden />
            Sair
          </button>
        </aside>

        <div className="min-w-0 flex-1 pb-24 md:pb-8">
          <header className="sticky top-0 z-20 border-b border-border/60 bg-background/80 px-4 py-4 backdrop-blur md:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h1 className="truncate font-display text-2xl font-semibold">{title}</h1>
                {subtitle ? (
                  <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to="/notificacoes"
                  aria-label="Lembretes"
                  className="flex size-10 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground md:hidden"
                >
                  <Bell className="size-5" aria-hidden />
                </Link>
                {action}
              </div>
            </div>
          </header>

          <main id="conteudo" className="px-4 py-6 md:px-8">
            {children}
          </main>
        </div>
      </div>

      {/* Navegação inferior mobile */}
      <nav
        aria-label="Navegação principal"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-card/95 backdrop-blur md:hidden"
      >
        <ul className="flex items-stretch justify-around">
          {NAV.filter((n) => n.mobile).map((item) => (
            <li key={item.to} className="flex-1">
              <Link
                to={item.to}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold text-muted-foreground transition-colors",
                )}
                activeProps={{ className: "text-primary" }}
              >
                <item.icon className="size-5" aria-hidden />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

export function EmptyState({
  icon: Icon = Sparkles,
  title,
  description,
  action,
}: {
  icon?: typeof Sparkles;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
      <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-brand-gradient text-white">
        <Icon className="size-7" aria-hidden />
      </span>
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
