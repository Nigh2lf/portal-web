"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CloudUpload, ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { addPhotosAction } from "../actions";

/** Arquivo escolhido: foto de celular passa de 5 MB, mas é reduzida antes do envio. */
const MAX_BYTES = 15 * 1024 * 1024;
/** GIF vai como está (preserva a animação), então vale o limite do que é enviado. */
const MAX_BYTES_GIF = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
/** Fotos são reduzidas no navegador antes do envio (legado redimensionava para 800×600). */
const MAX_WIDTH = 1600;
const MAX_HEIGHT = 1200;
const WEBP_QUALITY = 0.82;
const JPEG_QUALITY = 0.86;
/**
 * Tamanho por lote enviado à server action, medido no corpo já em base64 (o que trafega).
 * Fica bem abaixo dos limites do Next (10 MB no buffer do proxy por padrão, 20 MB configurados).
 */
const BATCH_BYTES = 6 * 1024 * 1024;

interface Pending {
  id: string;
  file: File;
  preview: string;
  error?: string;
}

interface Props {
  propertyId: string;
  currentTotal: number;
  limit: number;
}

function readDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

/**
 * Reduz e recodifica a foto no navegador: WebP quando o navegador sabe gerar (bem mais
 * leve que JPEG na mesma qualidade), JPEG caso contrário. Se a foto já cabia no tamanho
 * máximo e a versão recodificada não ficou menor, envia o arquivo original.
 */
async function optimize(file: File): Promise<string> {
  if (file.type === "image/gif") return readDataUrl(file); // preserva animação
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_WIDTH / bitmap.width, MAX_HEIGHT / bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return readDataUrl(file);
    // Fundo branco: PNG com transparência viraria preto no JPEG.
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    let output = canvas.toDataURL("image/webp", WEBP_QUALITY);
    // Navegador sem encoder WebP devolve PNG em silêncio.
    if (!output.startsWith("data:image/webp")) output = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
    if (scale === 1 && output.length * 0.75 >= file.size) return readDataUrl(file);
    return output;
  } catch {
    return readDataUrl(file);
  }
}

export function PhotosUploader({ propertyId, currentTotal, limit }: Props) {
  const router = useRouter();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Pending[]>([]);
  const [sending, setSending] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  const remaining = Math.max(0, limit - currentTotal);
  const valid = pending.filter((p) => !p.error);
  const limitFull = remaining === 0;

  function add(list: FileList | File[]) {
    const files = Array.from(list);
    if (files.length === 0) return;
    const added: Pending[] = [];
    let parkingSpaces = remaining - valid.length;
    for (const file of files) {
      const id = `${file.name}-${file.size}-${file.lastModified}`;
      if (pending.some((p) => p.id === id)) continue;
      let error: string | undefined;
      if (!TYPES.includes(file.type)) error = "Formato não suportado (use JPG, PNG, GIF ou WebP).";
      else if (file.type === "image/gif" && file.size > MAX_BYTES_GIF) error = "GIF maior que 5 MB.";
      else if (file.size > MAX_BYTES) error = "Arquivo maior que 15 MB.";
      else if (parkingSpaces <= 0) error = "Excede o limite de fotos do plano.";
      else parkingSpaces -= 1;
      added.push({ id, file, preview: URL.createObjectURL(file), error });
    }
    setPending((current) => [...current, ...added]);
    if (added.some((n) => n.error)) toast.warning("Alguns arquivos não podem ser enviados. Veja os avisos.");
  }

  function remove(id: string) {
    setPending((current) => {
      const target = current.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.preview);
      return current.filter((p) => p.id !== id);
    });
  }

  function clear() {
    pending.forEach((p) => URL.revokeObjectURL(p.preview));
    setPending([]);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function send() {
    if (valid.length === 0) return;
    setSending(true);
    setProgress({ done: 0, total: valid.length });
    let sent = 0;
    try {
      const urls: string[] = [];
      for (const p of valid) urls.push(await optimize(p.file));

      // Envia em lotes para respeitar o limite de corpo da server action.
      const batches: string[][] = [[]];
      let accumulated = 0;
      for (const u of urls) {
        const size = u.length;
        if (accumulated + size > BATCH_BYTES && batches[batches.length - 1]!.length > 0) {
          batches.push([]);
          accumulated = 0;
        }
        batches[batches.length - 1]!.push(u);
        accumulated += size;
      }

      for (const batch of batches) {
        const r = await addPhotosAction(propertyId, batch);
        if (!r.ok) {
          toast.error(r.message ?? "Falha ao enviar as fotos.");
          break;
        }
        sent += batch.length;
        setProgress({ done: sent, total: valid.length });
      }
      if (sent > 0) {
        toast.success(sent === 1 ? "1 foto adicionada." : `${sent} fotos adicionadas.`);
        clear();
        router.refresh();
      }
    } catch {
      if (sent > 0) {
        // Um lote anterior já foi gravado: mostra o que entrou em vez de parecer que nada foi enviado.
        toast.error(`Só ${sent} de ${valid.length} fotos foram enviadas. Tente enviar as demais de novo.`);
        clear();
        router.refresh();
      } else {
        toast.error("Não foi possível enviar as imagens. Tente enviar menos fotos por vez.");
      }
    } finally {
      setSending(false);
      setProgress(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Adicionar fotos</CardTitle>
        <CardDescription>
          JPG, PNG ou WebP de até 15 MB cada (GIF até 5 MB). As fotos são reduzidas e otimizadas antes do envio. Proporção recomendada <strong>4:3</strong>. Você pode enviar várias de uma vez.{" "}
          {limitFull ? <span className="text-destructive">Limite de {limit} fotos atingido: remova alguma para enviar novas.</span> : <>Restam <strong>{remaining - valid.length}</strong> de {limit} vagas.</>}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <label
          htmlFor={inputId}
          onDragOver={(e) => {
            e.preventDefault();
            if (!limitFull && !sending) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (!limitFull && !sending) add(e.dataTransfer.files);
          }}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors",
            dragging ? "border-brand bg-brand-soft" : "border-border hover:bg-muted/50",
            (limitFull || sending) && "pointer-events-none opacity-60",
          )}
        >
          <CloudUpload className="size-8 text-brand" aria-hidden />
          <span className="text-sm font-medium">Arraste as fotos aqui ou clique para escolher</span>
          <span className="text-xs text-muted-foreground">Até {Math.max(0, remaining - valid.length)} arquivos neste envio</span>
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept={TYPES.join(",")}
            multiple
            className="sr-only"
            disabled={limitFull || sending}
            onChange={(e) => {
              if (e.target.files) add(e.target.files);
              e.target.value = "";
            }}
          />
        </label>

        {pending.length > 0 && (
          <>
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6" aria-label="Fotos selecionadas">
              {pending.map((p) => (
                <li key={p.id} className={cn("relative overflow-hidden rounded-lg border bg-muted", p.error && "border-destructive")}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- pré-visualização local (blob:) */}
                  <img src={p.preview} alt={p.file.name} className="aspect-[4/3] w-full object-cover" />
                  {!sending && (
                    <button type="button" onClick={() => remove(p.id)} className="absolute top-1 right-1 rounded-full bg-background/90 p-1 text-foreground shadow hover:bg-background" aria-label={`Remover ${p.file.name} da seleção`}>
                      <X className="size-3.5" />
                    </button>
                  )}
                  {p.error && (
                    <p className="absolute inset-x-0 bottom-0 bg-destructive/90 px-1.5 py-1 text-[10px] leading-tight text-white" role="alert">
                      {p.error}
                    </p>
                  )}
                </li>
              ))}
            </ul>

            {progress && (
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Enviando fotos…</span>
                  <span className="tabular-nums">
                    {progress.done}/{progress.total}
                  </span>
                </div>
                <div role="progressbar" aria-valuemin={0} aria-valuemax={progress.total} aria-valuenow={progress.done} className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${progress.total ? Math.max(5, (progress.done / progress.total) * 100) : 0}%` }} />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">
                {valid.length} {valid.length === 1 ? "foto pronta" : "fotos prontas"} para envio
                {pending.length !== valid.length && ` · ${pending.length - valid.length} com problema`}
              </p>
              <div className="flex gap-2">
                <Button type="button" variant="ghost" onClick={clear} disabled={sending}>
                  Limpar
                </Button>
                <Button type="button" onClick={send} disabled={sending || valid.length === 0}>
                  {sending ? <Loader2 data-icon="inline-start" className="animate-spin" /> : <ImagePlus data-icon="inline-start" />}
                  Enviar {valid.length > 0 ? `${valid.length} ${valid.length === 1 ? "foto" : "fotos"}` : "fotos"}
                </Button>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
