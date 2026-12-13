"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { clearFavorites } from "@/features/favorites/actions";

export function ClearFavoritesButton() {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const r = await clearFavorites();
          if (r.ok) toast.success(r.message);
          else toast.error(r.message ?? "Não foi possível limpar a lista.");
          router.refresh();
        })
      }
    >
      <Trash data-icon="inline-start" />
      Limpar lista
    </Button>
  );
}
