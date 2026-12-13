"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startNavigation } from "@/components/layout/navigation-progress";
import { Heart, Trash } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { toggleFavorite } from "@/features/favorites/actions";
import { cn } from "@/lib/utils";

interface Props {
  propertyId: string;
  /** Estado inicial lido no servidor (`readFavorites()`). */
  initial: boolean;
  /**
   * `icone`: coração flutuante no card. `botao`: botão com texto (detalhe).
   * `remover`: botão "Remover" da página de favoritos (atualiza a lista).
   */
  variant?: "icone" | "botao" | "remover";
  className?: string;
}

export function FavoriteButton({ propertyId, initial, variant = "icone", className }: Props) {
  const [favorite, setFavorite] = useState(initial);
  const [pending, start] = useTransition();
  const router = useRouter();

  function toggle() {
    const previous = favorite;
    setFavorite(!previous);
    start(async () => {
      const r = await toggleFavorite(propertyId);
      if (!r.ok || !r.data) {
        setFavorite(previous);
        toast.error(r.message ?? "Não foi possível atualizar os favoritos.");
        return;
      }
      setFavorite(r.data.favorite);
      if (variant === "remover") {
        toast.success(r.message);
        router.refresh();
        return;
      }
      if (r.data.favorite) {
        toast.success("Imóvel salvo nos favoritos.", {
          action: { label: "Ver favoritos", onClick: () => {
              startNavigation();
              router.push("/favoritos");
            } },
        });
      } else {
        toast(r.message);
      }
    });
  }

  if (variant === "remover") {
    return (
      <Button type="button" variant="outline" size="sm" onClick={toggle} disabled={pending} className={className}>
        <Trash data-icon="inline-start" />
        Remover
      </Button>
    );
  }

  if (variant === "botao") {
    return (
      <Button type="button" variant="outline" onClick={toggle} disabled={pending} aria-pressed={favorite} className={className}>
        <Heart data-icon="inline-start" className={cn(favorite && "fill-destructive text-destructive")} />
        {favorite ? "Favoritado" : "Favoritar"}
      </Button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={favorite}
      aria-label={favorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
      title={favorite ? "Remover dos favoritos" : "Favoritar"}
      className={cn(
        "flex size-9 items-center justify-center rounded-full bg-white/90 text-foreground shadow-sm backdrop-blur transition-all hover:scale-105 hover:bg-white focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-70",
        className,
      )}
    >
      <Heart className={cn("size-[18px] transition-colors", favorite ? "fill-destructive text-destructive" : "text-foreground/70")} aria-hidden />
    </button>
  );
}

/** Atalho para o header/menu: link para favoritos com contador. */
export function FavoritesLink({ total }: { total: number }) {
  return (
    <Button asChild variant="ghost" size="sm">
      <Link href="/favoritos">
        <Heart data-icon="inline-start" />
        Favoritos{total > 0 && ` (${total})`}
      </Link>
    </Button>
  );
}
