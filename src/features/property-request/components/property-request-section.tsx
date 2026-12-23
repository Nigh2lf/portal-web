import { Bell, ClipboardList, Handshake, Search } from "lucide-react";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { getRepository } from "@/lib/api";
import { getPortal } from "@/lib/tenant/get-portal";
import { PropertyRequestForm } from "./property-request-form";

const steps = [
  { icon: ClipboardList, title: "Descreva o imóvel", text: "Tipo, bairro, faixa de preço e o que não pode faltar." },
  { icon: Search, title: "Nós procuramos", text: "O pedido chega a quem tem imóveis compatíveis." },
  { icon: Bell, title: "Você recebe as opções", text: "Contato direto por e-mail, telefone ou WhatsApp." },
];

/** Página de encomenda (`/encomendar`): o pedido chega ao portal, que repassa às imobiliárias parceiras. */
export async function PropertyRequestSection() {
  const [portal, repo] = await Promise.all([getPortal(), getRepository()]);
  const [types, cities] = await Promise.all([repo.listTypes(), repo.listCities(portal.id)]);
  const initialNeighborhoods = cities.length === 1 ? await repo.listNeighborhoods({ cityId: cities[0]!.id, portalId: portal.id }) : [];

  return (
    <>
      <PageHeader
        title="Encomende um imóvel"
        subtitle={`Não encontrou o que procura? Conte para nós o imóvel ideal e a equipe do ${portal.name} ajuda você a encontrá-lo.`}
        crumbs={[{ name: "Encomendar" }]}
      />
      <Container className="grid gap-10 py-10 lg:grid-cols-[1fr_340px] sm:py-14">
        <div className="card-elevated p-6 sm:p-8">
          <PropertyRequestForm types={types} cities={cities} initialNeighborhoods={initialNeighborhoods} />
        </div>
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="card-elevated p-6">
            <h2 className="text-lg font-semibold">Como funciona</h2>
            <ol className="mt-4 space-y-4">
              {steps.map((p, i) => (
                <li key={p.title} className="flex gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                    <p.icon className="size-4" aria-hidden />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">
                      {i + 1}. {p.title}
                    </p>
                    <p className="text-sm text-muted-foreground">{p.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-xl border border-dashed p-5 text-sm">
            <Handshake className="size-6 text-brand" aria-hidden />
            <p className="mt-2 text-muted-foreground">
              A equipe do portal repassa seu pedido às imobiliárias parceiras que recebem encomendas. Quem tiver um imóvel
              compatível fala direto com você.
            </p>
          </div>
        </aside>
      </Container>
    </>
  );
}
