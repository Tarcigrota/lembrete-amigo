import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Flower2, Gift, Heart, PartyPopper, Pencil, Share2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { CardRow, Person } from "@/lib/api";
import { CARD_FRAMES, CARD_TEMPLATES, normalizeCardFrame } from "@/lib/card-design";
import { CARD_THEMES } from "@/lib/dates";
import { CardPreview, FrameArtwork } from "@/components/CardPreview";
import { PersonDialog } from "@/components/PersonDialog";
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

const frameThumbnailThemes: Record<string, string> = {
  none: "bg-muted text-muted-foreground",
  minimal: "bg-gradient-to-br from-slate-700 to-slate-900 text-white",
  botanical: "bg-gradient-to-br from-emerald-500 to-teal-700 text-white",
  affectionate: "bg-gradient-to-br from-rose-400 to-pink-600 text-white",
  festive: "bg-gradient-to-br from-amber-400 to-orange-600 text-white",
};

export function CardDialog({
  open,
  onOpenChange,
  people,
  card,
  initialMessage,
  initialPersonId,
  showCreatedPreview = false,
  onReturnToSource,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  people: Person[];
  card?: CardRow | null;
  initialMessage?: string;
  initialPersonId?: string;
  showCreatedPreview?: boolean;
  onReturnToSource?: () => void;
}) {
  const [personId, setPersonId] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [theme, setTheme] = useState("lilas");
  const [customColor, setCustomColor] = useState<string | null>(null);
  const [frameId, setFrameId] = useState("none");
  const [templateId, setTemplateId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [personOpen, setPersonOpen] = useState(false);
  const [createdPerson, setCreatedPerson] = useState<Person | null>(null);
  const [createdCard, setCreatedCard] = useState<CardRow | null>(null);
  const [editingCreatedCard, setEditingCreatedCard] = useState<CardRow | null>(null);
  const queryClient = useQueryClient();
  const availablePeople = createdPerson && !people.some((person) => person.id === createdPerson.id)
    ? [...people, createdPerson]
    : people;
  const isEditing = Boolean(card || editingCreatedCard);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setCreatedPerson(null);
    setCreatedCard(null);
    setEditingCreatedCard(null);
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
        person_id: personId,
        title: title.trim(),
        message: message.trim(),
        theme,
        custom_color: customColor,
        frame_id: frameId === "none" ? null : frameId,
        template_id: templateId,
      };
      const cardId = card?.id ?? editingCreatedCard?.id;
      if (cardId) {
        const { data, error } = await supabase
          .from("cards")
          .update(payload)
          .eq("id", cardId)
          .select("*")
          .single();
        if (error) throw new Error(error.message);
        return data as CardRow;
      } else {
        const { data, error } = await supabase.from("cards").insert(payload).select("*").single();
        if (error) throw new Error(error.message);
        return data as CardRow;
      }
    },
    onSuccess: (savedCard) => {
      queryClient.invalidateQueries();
      const wasEditing = Boolean(card || editingCreatedCard);
      toast.success(wasEditing ? "Cartão atualizado!" : "Cartão criado!");
      if (!card && showCreatedPreview) {
        setEditingCreatedCard(null);
        setCreatedCard(savedCard);
        return;
      }
      onOpenChange(false);
    },
    onError: (e: Error) => setError(e.message),
  });

  async function shareCreatedCard() {
    if (!createdCard) return;
    const url = `${window.location.origin}/cartao/${createdCard.share_slug}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: createdCard.title, url });
        return;
      } catch {
        /* compartilhamento cancelado ou indisponível; oferece o link copiado */
      }
    }
    await navigator.clipboard.writeText(url);
    toast.success("Link do cartão copiado!");
  }

  if (createdCard) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Seu cartão está pronto</DialogTitle>
            <DialogDescription>Confira o resultado antes de compartilhar.</DialogDescription>
          </DialogHeader>
          <CardPreview
            title={createdCard.title}
            message={createdCard.message}
            theme={createdCard.theme}
            customColor={createdCard.custom_color}
            frameId={createdCard.frame_id}
            className="min-h-72"
            titleClassName="text-2xl"
            messageClassName="text-base leading-relaxed"
          />
          <div className="grid gap-2 sm:grid-cols-2">
            <Button type="button" variant="ghost" onClick={() => {
              onOpenChange(false);
              onReturnToSource?.();
            }} className="sm:col-span-2">
              <ArrowLeft className="size-4" aria-hidden />
              Voltar à mensagem
            </Button>
            <Button type="button" variant="secondary" onClick={() => {
              setEditingCreatedCard(createdCard);
              setPersonId(createdCard.person_id ?? "");
              setTitle(createdCard.title);
              setMessage(createdCard.message);
              setTheme(createdCard.theme);
              setCustomColor(createdCard.custom_color);
              setFrameId(normalizeCardFrame(createdCard.frame_id));
              setTemplateId(createdCard.template_id);
              setCreatedCard(null);
            }}>
              <Pencil className="size-4" aria-hidden />
              Editar cartão
            </Button>
            <Button type="button" onClick={() => void shareCreatedCard()}>
              <Share2 className="size-4" aria-hidden />
              Compartilhar cartão
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar cartão" : "Novo cartão"}</DialogTitle>
          <DialogDescription>Monte um cartão bonito e compartilhe por link.</DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!personId) return setError("Escolha uma pessoa ou cadastre uma nova.");
            if (!title.trim()) return setError("Dê um título ao cartão.");
            if (!message.trim()) return setError("Escreva a mensagem do cartão.");
            save.mutate();
          }}
        >
          {!isEditing ? (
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
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="c-person">Para quem? *</Label>
              <Button type="button" variant="ghost" size="sm" onClick={() => setPersonOpen(true)}>
                Adicionar nova pessoa
              </Button>
            </div>
            <select
              id="c-person"
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={personId}
              onChange={(e) => setPersonId(e.target.value)}
            >
              <option value="" disabled>Selecione uma pessoa</option>
              {availablePeople.map((p) => (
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
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {CARD_FRAMES.map((frame) => (
                <Button
                  key={frame.value}
                  type="button"
                  variant={frameId === frame.value ? "secondary" : "outline"}
                  aria-pressed={frameId === frame.value}
                  className="h-auto min-h-24 flex-col gap-1.5 whitespace-normal px-2 py-2 text-xs"
                  onClick={() => setFrameId(frame.value)}
                >
                  <span className={cn(
                    "relative block h-16 w-full overflow-hidden rounded-md shadow-sm [&_svg]:!size-full",
                    frameThumbnailThemes[frame.value],
                  )}>
                    {frame.value === "none" ? (
                      <span className="absolute inset-x-3 top-1/2 space-y-1 -translate-y-1/2">
                        <span className="mx-auto block h-1 w-8 rounded-full bg-current opacity-65" />
                        <span className="mx-auto block h-0.5 w-12 rounded-full bg-current opacity-35" />
                      </span>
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
        <PersonDialog
          open={personOpen}
          onOpenChange={setPersonOpen}
          onSaved={(person) => {
            setCreatedPerson(person);
            setPersonId(person.id);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
