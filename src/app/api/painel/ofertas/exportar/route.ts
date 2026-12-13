import type { NextRequest } from "next/server";
import { getRepository } from "@/lib/api";
import type { Message } from "@/lib/api/types";
import { getSession } from "@/lib/auth/session";
import { PREFERENCE_LABELS, validDate, formatDateTime, todayISO } from "@/features/panel/utils";

const SEP = ";";
const BATCH = 200;
const COLUMNS = ["Data", "Código do imóvel", "Imóvel", "Nome", "E-mail", "Telefone", "Preferência de contato", "Origem", "Mensagem"];
const ORIGIN: Record<Message["origin"], string> = { imovel: "Anúncio", hotsite: "Hotsite", mobile: "Celular" };

/** Escapa célula CSV: aspas duplas e quebras de linha preservadas dentro de aspas. */
function cell(v: string | null | undefined) {
  const s = (v ?? "").replace(/\r?\n/g, " ").trim();
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function row(values: Array<string | null | undefined>) {
  return `${values.map(cell).join(SEP)}\r\n`;
}

/**
 * GET /api/painel/ofertas/exportar?inicio=YYYY-MM-DD&fim=YYYY-MM-DD
 * CSV (UTF-8 com BOM, separador ";") das mensagens recebidas no período,
 * gerado em streaming. Substitui o `Excel.php` do legado.
 */
export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return new Response("Não autenticado.", { status: 401 });

  const sp = request.nextUrl.searchParams;
  let start = validDate(sp.get("inicio") ?? undefined);
  let end = validDate(sp.get("fim") ?? undefined);
  if (start && end && start > end) [start, end] = [end, start];

  const repo = await getRepository();
  const advertiserId = session.advertiser_id;
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(encoder.encode(`﻿${row(COLUMNS)}`));
      let page = 1;
      let totalPages = 1;
      try {
        do {
          const r = await repo.listMessages(advertiserId, { start, end, page, per_page: BATCH });
          totalPages = r.total_pages;
          let block = "";
          for (const m of r.results) {
            block += row([
              formatDateTime(m.created_at),
              m.property_code,
              m.property_title,
              m.name,
              m.email,
              m.phone,
              m.preferences.map((p) => PREFERENCE_LABELS[p]).join(", "),
              ORIGIN[m.origin],
              m.message,
            ]);
          }
          if (block) controller.enqueue(encoder.encode(block));
          page += 1;
        } while (page <= totalPages);
        controller.close();
      } catch (e) {
        controller.error(e);
      }
    },
  });

  const suffix = start && end ? `${start}_a_${end}` : todayISO();
  return new Response(stream, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ofertas-recebidas-${suffix}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
