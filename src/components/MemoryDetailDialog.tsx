import { CalendarDays, MapPin, Pencil, Tag, Trash2 } from "lucide-react";
import type { Memory } from "@/lib/api";
import { MemoryPhoto } from "@/components/MemoryPhoto";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function formatMemoryDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function MemoryDetailDialog({
  memory,
  personName,
  onOpenChange,
  onEdit,
  onDelete,
}: {
  memory: Memory | null;
  personName: string;
  onOpenChange: (open: boolean) => void;
  onEdit: (memory: Memory) => void;
  onDelete: (memory: Memory) => void;
}) {
  if (!memory) return null;

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] w-[calc(100%-1.5rem)] overflow-y-auto overflow-x-hidden rounded-2xl p-0 sm:max-w-2xl">
        <div className="aspect-[16/10] min-h-56 overflow-hidden bg-secondary/40 sm:aspect-[16/9]">
          <MemoryPhoto
            photo={memory.photo}
            alt={`Foto da memória ${memory.title}`}
            className="min-h-56"
          />
        </div>

        <div className="space-y-5 p-5 sm:p-7">
          <DialogHeader className="text-left">
            <DialogTitle className="pr-8 font-display text-2xl leading-tight text-heading sm:text-3xl">
              {memory.title}
            </DialogTitle>
            <DialogDescription>Uma memória guardada com {personName}.</DialogDescription>
          </DialogHeader>

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <p className="flex items-center gap-2">
              <CalendarDays className="size-4 shrink-0 text-primary" aria-hidden />
              {formatMemoryDate(memory.date)}
            </p>
            {memory.location ? (
              <p className="flex min-w-0 items-center gap-2">
                <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
                <span className="break-words">{memory.location}</span>
              </p>
            ) : null}
            {memory.event ? (
              <p className="flex min-w-0 items-center gap-2">
                <Tag className="size-4 shrink-0 text-primary" aria-hidden />
                <span className="break-words">{memory.event}</span>
              </p>
            ) : null}
          </div>

          {memory.caption ? (
            <p className="whitespace-pre-wrap break-words text-[0.95rem] leading-7 text-foreground">
              {memory.caption}
            </p>
          ) : (
            <p className="text-sm italic text-muted-foreground">Esta memória foi guardada sem legenda.</p>
          )}

          <DialogFooter className="gap-2 sm:justify-between">
            <Button type="button" variant="ghost" onClick={() => onDelete(memory)}>
              <Trash2 className="size-4 text-destructive" aria-hidden />
              Excluir
            </Button>
            <Button type="button" onClick={() => onEdit(memory)}>
              <Pencil className="size-4" aria-hidden />
              Editar memória
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}