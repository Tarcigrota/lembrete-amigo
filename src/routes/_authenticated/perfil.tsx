import { useEffect, useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEntitlements } from "@/lib/entitlements";

export const Route = createFileRoute("/_authenticated/perfil")({
  component: Perfil,
  head: () => ({ meta: [
    { title: "Perfil | Lembre-me" },
    { name: "description", content: "Consulte seus dados e o plano atual no Lembre-me." },
    { property: "og:title", content: "Perfil | Lembre-me" },
    { property: "og:description", content: "Consulte seus dados e o plano atual no Lembre-me." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
});

function Perfil() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [fullName, setFullName] = useState("");
  const entitlements = useEntitlements();

  const profile = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;
      if (!user) return null;
      const { data } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .maybeSingle();
      return { email: user.email ?? "", full_name: data?.full_name ?? "" };
    },
  });

  useEffect(() => {
    if (profile.data) setFullName(profile.data.full_name);
  }, [profile.data]);

  const save = useMutation({
    mutationFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;
      if (!user) throw new Error("Sessão expirada.");
      const { error } = await supabase
        .from("profiles")
        .update({ full_name: fullName.trim() })
        .eq("id", user.id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Perfil atualizado!");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    router.navigate({ to: "/auth", replace: true });
  }

  return (
    <AppShell title="Perfil" subtitle="Seus dados e preferências">
      <div className="max-w-lg space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-display">Seus dados</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="full_name">Seu nome</Label>
              <Input
                id="full_name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Como quer ser chamado(a)?"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Plano atual</Label>
              <p className="text-sm font-semibold capitalize">{entitlements.data?.plan ?? "free"}</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" value={profile.data?.email ?? ""} readOnly disabled />
            </div>
            <Button
              onClick={() => save.mutate()}
              disabled={save.isPending}
              className="bg-brand-gradient text-white hover:opacity-90"
            >
              {save.isPending ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
                  Salvando...
                </>
              ) : (
                "Salvar alterações"
              )}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display">Sair da conta</CardTitle>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={signOut}>
              <LogOut className="mr-1.5 size-4" aria-hidden />
              Sair
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
