import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Flower2, Gift, Heart, PartyPopper, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { CardRow, Person } from "@/lib/api";
import { CARD_FRAMES, CARD_TEMPLATES, normalizeCardFrame } from "@/lib/card-design";
import { CARD_THEMES } from "@/lib/dates";
import { CardPreview, FrameArtwork } from "@/components/CardPreview";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const templateIcons = {
  "birthday-new-cycle": Gift,
  "friendship-presence": Heart,
  "celebrate-achievement": PartyPopper,
  "gratitude-kindness": Flower2,
  "special-memory": Sparkles,
};

export function CardDialog({
  open,
  onOpenChange,
  people,
  card,
  initialMessage,
  initialPersonId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  people: Person[];
  card?: CardRow | null;
  initialMessage?: string;
  initialPersonId?: string;
}) {
  const [personId, setPersonId] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [theme, setTheme] = useState("lilas");
  const [customColor, setCustomColor] = useState<string | null>(null);
  const [frameId, setFrameId] = useState("none");
  const [templateId, setTemplateId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!open) return;
    setError(null);
    setPersonId(card?.person_id ?? initialPersonId ?? "");
    setTitle(card?.title ?? "Feliz aniversário!");
    setMessage(card?.message ?? initialMessage ?? "");
    setTheme(card?.theme ?? "lilas");
    setCustomColor(card?.custom_color ?? null);
    setFrameId(normalizeCardFrame(card?.frame_id));
    setTemplateId(card?.template_id ?? null);
  }, [open, card, initialMessage, initialPersonId]);

  const save = useMutation({
    mutationFn: async () => {
      const { data: session } = await supabase.auth.getUser();
      const userId = session.user?.id;
      if (!userId) throw new Error("Sessão expirada.");
      const payload = {
        user_id: userId,
        person_id: personId || null,
        title: title.trim(),
        message: message.trim(),
        theme,
        custom_color: customColor,
        frame_id: frameId === "none" ? null : frameId,
        template_id: templateId,
      };
      if (card?.id) {
        const { error } = await supabase.from("cards").update(payload).eq("id", card.id);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await supabase.from("cards").insert(payload);
        if (error) throw new Error(error.message);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success(card ? "Cartão atualizado!" : "Cartão criado!");
      onOpenChange(false);
    },
    onError: (e: Error) => setError(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{card ? "Editar cartão" : "Novo cartão"}</DialogTitle>
          <DialogDescription>Monte um cartão bonito e compartilhe por link.</DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return setError("Dê um título ao cartão.");
            if (!message.trim()) return setError("Escreva a mensagem do cartão.");
            save.mutate();
          }}
        >
          {!card ? (
            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold">Comece com um modelo</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {CARD_TEMPLATES.map((template) => {
                  const TemplateIcon = templateIcons[template.id];
                  return <Button
                    key={template.id}
                    type="button"
                    variant={templateId === template.id ? "secondary" : "outline"}
                    aria-pressed={templateId === template.id}
                    className="h-auto min-h-16 justify-start whitespace-normal px-3 py-2 text-left"
                    onClick={() => {
                      setTemplateId(template.id);
                      setTitle(template.title);
                      setMessage(template.message);
                      setTheme(template.theme);
                      setCustomColor(null);
                      setFrameId(template.frameId);
                    }}
                  >
                    <TemplateIcon aria-hidden className="size-4 shrink-0" />
                    <span className="text-xs leading-tight">{template.category}</span>
                  </Button>
                })}
              </div>
            </fieldset>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="c-person">Para quem</Label>
            <select
              id="c-person"
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={personId}
              onChange={(e) => setPersonId(e.target.value)}
            >
              <option value="">Sem pessoa específica</option>
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="c-title">Título *</Label>
            <Input id="c-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="c-message">Mensagem *</Label>
            <Textarea
              id="c-message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Tema visual</legend>
            <div className="flex flex-wrap gap-2 rounded-xl border border-border/70 bg-muted/35 p-2">
              {CARD_THEMES.map((t) => (
                <Button
                  key={t.value}
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-pressed={theme === t.value}
                  onClick={() => {
                    setTheme(t.value);
                    setCustomColor(null);
                  }}
                  className={cn(
                    "size-11 rounded-xl ring-offset-2 transition hover:opacity-90",
                    t.className,
                    theme === t.value && !customColor && "ring-2 ring-primary",
                  )}
                  title={t.label}
                >
                  <span className="sr-only">{t.label}</span>
                </Button>
              ))}
              <label
                className={cn(
                  "relative flex h-11 min-w-36 cursor-pointer items-center gap-2 rounded-xl border border-input bg-background px-3 text-xs font-semibold transition hover:bg-accent",
                  customColor && "ring-2 ring-primary ring-offset-2",
                )}
              >
                <span
                  aria-hidden
                  className="size-6 shrink-0 rounded-full border border-border shadow-sm"
                  style={{ backgroundColor: customColor ?? "#8b5cf6" }}
                />
                Escolher uma cor
                <Input
                  type="color"
                  aria-label="Escolher uma cor personalizada"
                  value={customColor ?? "#8b5cf6"}
                  onInput={(event) => setCustomColor(event.currentTarget.value)}
                  onChange={(event) => setCustomColor(event.target.value)}
                  className="absolute inset-0 size-full cursor-pointer opacity-0"
                />
              </label>
            </div>
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Moldura</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {CARD_FRAMES.map((frame) => (
                <Button
                  key={frame.value}
                  type="button"
                  variant={frameId === frame.value ? "secondary" : "outline"}
                  aria-pressed={frameId === frame.value}
                  className="h-auto min-h-20 flex-col gap-1.5 whitespace-normal px-2 py-2 text-xs"
                  onClick={() => setFrameId(frame.value)}
                >
                  <span className="relative block h-10 w-full max-w-20 overflow-hidden rounded-md bg-brand-gradient text-white shadow-sm">
                    {frame.value === "none" ? (
                      <span className="absolute inset-2 rounded-sm border border-current opacity-30" />
                    ) : (
                      <FrameArtwork frameId={frame.value} compact />
                    )}
                  </span>
                  {frame.label}
                </Button>
              ))}
            </div>
          </fieldset>

          <CardPreview
            title={title}
            message={message}
            theme={theme}
            customColor={customColor}
            frameId={frameId}
            className="min-h-48 text-center shadow-primary/15"
          />

          {error ? (
            <p role="alert" className="text-sm font-semibold text-destructive">
              {error}
            </p>
          ) : null}

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? "Salvando..." : "Salvar cartão"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
