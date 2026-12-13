import Link from "next/link";
import { ArrowRight, Inbox } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Message } from "@/lib/api/types";
import { initials, truncate } from "@/lib/utils/format";
import { PREFERENCE_LABELS, formatDateTime } from "../utils";
import { EmptyState } from "./empty-state";

export function RecentLeads({ messages, className }: { messages: Message[]; className?: string }) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Últimos contatos</CardTitle>
        <CardDescription>Interessados que enviaram mensagem pelos seus anúncios.</CardDescription>
        <CardAction>
          <Button asChild variant="ghost" size="sm">
            <Link href="/painel/ofertas">
              Ver todas <ArrowRight data-icon="inline-end" />
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {messages.length === 0 ? (
          <EmptyState icon={Inbox} title="Nenhuma mensagem ainda" description="Quando alguém se interessar por um imóvel seu, o contato aparece aqui." className="py-8" />
        ) : (
          <ul className="divide-y">
            {messages.map((m) => (
              <li key={m.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                <Avatar>
                  <AvatarFallback className="bg-brand-soft text-brand text-xs font-semibold">{initials(m.name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <p className="truncate text-sm font-medium">{m.name}</p>
                    <time dateTime={m.created_at} className="text-xs text-muted-foreground tabular-nums">
                      {formatDateTime(m.created_at)}
                    </time>
                  </div>
                  {m.property_code && (
                    <p className="truncate text-xs text-muted-foreground">
                      Imóvel <span className="font-medium text-foreground">{m.property_code}</span>
                      {m.property_title ? ` · ${m.property_title}` : ""}
                    </p>
                  )}
                  <p className="mt-1 text-sm text-foreground/80">{truncate(m.message, 140)}</p>
                  {m.preferences.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {m.preferences.map((p) => (
                        <Badge key={p} variant="outline" className="h-4.5 text-[10px]">
                          {PREFERENCE_LABELS[p]}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
