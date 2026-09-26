import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Memory, Person } from "@/lib/api";
import {
  deleteMemoryPhoto,
  uploadMemoryPhoto,
  useMemoryPhotoUrl,
} from "@/lib/memory-photos";
import { PersonAvatar } from "@/components/PersonAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const MEMORY_EVENTS = ["Viagem", "Aniversário", "Show", "Encontro", "Conquista", "Dia especial", "Outro"] as const;

const memorySchema = z.object({
  personId: z.string().uuid("Escolha uma pessoa."),
  title: z.string().trim().min(1, "Informe um título.").max(120, "Use até 120 caracteres no título."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe a data da memória."),
  location: z.string().trim().max(160, "Use até 160 caracteres no local."),
  event: z.string().trim().max(80, "Use até 80 caracteres no evento."),
  caption: z.string().trim().max(2000, "Use até 2.000 caracteres na legenda."),
});

export function MemoryDialog({
  open,
  onOpenChange,
  people,
  memory,
  defaultPersonId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  people: Person[];
  memory?: Memory | null;
  defaultPersonId?: string;
}) {
  const [personId, setPersonId] = useState("");
  const [photo, setPhoto] = useState("");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [event, setEvent] = useState("");
  const [customEvent, setCustomEvent] = useState("");
  const [caption, setCaption] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const originalPhoto = memory?.photo ?? "";
  const inputRef = useRef<HTMLInputElement>(null);
  const savedRef = useRef(false);
  const preview = useMemoryPhotoUrl(photo);
  const queryClient = useQueryClient();
  const selectedPerson = people.find((person) => person.id === personId);

  useEffect(() => {
    if (!open) return;
    savedRef.current = false;
    const knownEvent = MEMORY_EVENTS.includes(memory?.event as (typeof MEMORY_EVENTS)[number]);
    setPersonId(memory?.person_id ?? defaultPersonId ?? "");
    setPhoto(memory?.photo ?? "");
    setTitle(memory?.title ?? "");
    setDate(memory?.date ?? "");
    setLocation(memory?.location ?? "");
    setEvent(knownEvent ? (memory?.event ?? "") : memory?.event ? "Outro" : "");
    setCustomEvent(!knownEvent ? (memory?.event ?? "") : "");
    setCaption(memory?.caption ?? "");
    setError(null);
  }, [open, memory, defaultPersonId]);

  async function choosePhoto(file?: File | null) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Escolha um arquivo de imagem.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("A imagem deve ter até 5 MB.");
      return;
    }

    setUploading(true);
    try {
      const previous = photo;
      const path = await uploadMemoryPhoto(file);
      setPhoto(path);
      if (previous && previous !== originalPhoto) await deleteMemoryPhoto(previous);
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Não foi possível enviar a foto.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const save = useMutation({
    mutationFn: async () => {
      const parsed = memorySchema.parse({
        personId,
        title,
        date,
        location,
        event: event === "Outro" ? customEvent : event,
        caption,
      });
      const { data } = await supabase.auth.getUser();
      const userId = data.user?.id;
      if (!userId) throw new Error("Sessão expirada. Entre novamente.");

      const payload = {
        user_id: userId,
        person_id: parsed.personId,
        photo: photo || null,
        title: parsed.title,
        date: parsed.date,
        location: parsed.location || null,
        event: parsed.event || null,
        caption: parsed.caption || null,
      };
      if (memory) {
        const { error: updateError } = await supabase.from("memories").update(payload).eq("id", memory.id);
        if (updateError) throw new Error(updateError.message);
      } else {
        const { error: insertError } = await supabase.from("memories").insert(payload);
        if (insertError) throw new Error(insertError.message);
      }
    },
    onSuccess: () => {
      savedRef.current = true;
      if (originalPhoto && originalPhoto !== photo) {
        void deleteMemoryPhoto(originalPhoto).catch(() => undefined);
      }
      queryClient.invalidateQueries({ queryKey: ["memories"] });
      toast.success(memory ? "Memória atualizada!" : "Memória guardada!");
      onOpenChange(false);
    },
    onError: (reason) => {
      if (reason instanceof z.ZodError) setError(reason.issues[0]?.message ?? "Revise os campos.");
      else setError(reason instanceof Error ? reason.message : "Não foi possível salvar a memória.");
    },
  });

  function changeOpen(nextOpen: boolean) {
    if (!nextOpen && photo && photo !== originalPhoto && !savedRef.current) {
      void deleteMemoryPhoto(photo).catch(() => undefined);
    }
    onOpenChange(nextOpen);
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent className="max-h-[92vh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-2xl p-4 sm:max-w-xl sm:p-6">
        <DialogHeader>
          <DialogTitle>{memory ? "Editar memória" : "Nova memória"}</DialogTitle>
          <DialogDescription>Guarde um momento vivido com alguém importante.</DialogDescription>
        </DialogHeader>

        {people.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-6 text-center">
            <p className="font-semibold text-heading">Cadastre uma pessoa primeiro</p>
            <p className="mt-1 text-sm text-muted-foreground">Toda memória precisa estar ligada a alguém do Lembre-me.</p>
          </div>
        ) : (
          <form className="space-y-5" onSubmit={(submitEvent) => { submitEvent.preventDefault(); save.mutate(); }}>
            <div className="space-y-2">
              <Label htmlFor="memory-person">Pessoa *</Label>
              <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-card p-3">
                <PersonAvatar name={selectedPerson?.name ?? "Pessoa"} photoUrl={selectedPerson?.photo_url ?? null} className="size-11 shrink-0" />
                <select
                  id="memory-person"
                  className="h-10 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-sm"
                  value={personId}
                  onChange={(changeEvent) => setPersonId(changeEvent.target.value)}
                >
                  <option value="" disabled>Selecione uma pessoa</option>
                  {people.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="memory-photo">Foto</Label>
              <div className="overflow-hidden rounded-2xl border border-border/70 bg-card">
                {preview ? <img src={preview} alt="Prévia da memória" className="aspect-[16/9] w-full object-cover" /> : (
                  <div className="flex aspect-[16/9] items-center justify-center bg-secondary/45 text-muted-foreground"><ImagePlus className="size-8" aria-hidden /></div>
                )}
                <div className="flex flex-wrap gap-2 p-3">
                  <input ref={inputRef} id="memory-photo" type="file" accept="image/*" className="sr-only" onChange={(changeEvent) => void choosePhoto(changeEvent.target.files?.[0])} />
                  <Button type="button" variant="secondary" disabled={uploading} onClick={() => inputRef.current?.click()}>
                    {uploading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ImagePlus className="size-4" aria-hidden />}
                    {photo ? "Substituir foto" : "Adicionar foto"}
                  </Button>
                  {photo ? <Button type="button" variant="ghost" disabled={uploading} onClick={() => { const previous = photo; setPhoto(""); if (previous !== originalPhoto) void deleteMemoryPhoto(previous).catch(() => toast.error("Não foi possível remover a foto.")); }}><Trash2 className="size-4" aria-hidden />Remover</Button> : null}
                </div>
              </div>
            </div>

            <div className="space-y-1.5"><Label htmlFor="memory-title">Título *</Label><Input id="memory-title" maxLength={120} value={title} placeholder="Nosso primeiro show juntas" onChange={(changeEvent) => setTitle(changeEvent.target.value)} /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5"><Label htmlFor="memory-date">Data *</Label><Input id="memory-date" type="date" value={date} onChange={(changeEvent) => setDate(changeEvent.target.value)} /></div>
              <div className="space-y-1.5"><Label htmlFor="memory-location">Local</Label><Input id="memory-location" maxLength={160} value={location} placeholder="Lapa — Rio de Janeiro" onChange={(changeEvent) => setLocation(changeEvent.target.value)} /></div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="memory-event">Evento</Label>
              <select id="memory-event" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={event} onChange={(changeEvent) => setEvent(changeEvent.target.value)}>
                <option value="">Selecione um evento</option>
                {MEMORY_EVENTS.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
              {event === "Outro" ? <Input aria-label="Outro evento" maxLength={80} value={customEvent} placeholder="Qual foi o evento?" onChange={(changeEvent) => setCustomEvent(changeEvent.target.value)} /> : null}
            </div>
            <div className="space-y-1.5"><Label htmlFor="memory-caption">Legenda</Label><Textarea id="memory-caption" rows={5} maxLength={2000} value={caption} placeholder="Foi um daqueles dias simples que acabam virando uma memória enorme." onChange={(changeEvent) => setCaption(changeEvent.target.value)} /></div>

            {error ? <p role="alert" className="text-sm font-semibold text-destructive">{error}</p> : null}
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => changeOpen(false)}>Cancelar</Button>
              <Button type="submit" disabled={save.isPending || uploading}>{save.isPending ? "Salvando..." : "Salvar memória"}</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}