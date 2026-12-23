const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

const brlCents = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
});

const number = new Intl.NumberFormat("pt-BR");

export function formatCurrency(value: number | null | undefined, withCents = false) {
  if (value === null || value === undefined) return "Sob consulta";
  return withCents ? brlCents.format(value) : brl.format(value);
}

export function formatNumber(value: number | null | undefined) {
  if (value === null || value === undefined) return "--";
  return number.format(value);
}

export function formatArea(value: number | null | undefined) {
  if (!value) return "--";
  return `${number.format(value)} m²`;
}

export function formatDate(iso: string, options: Intl.DateTimeFormatOptions = {}) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
    ...options,
  }).format(new Date(iso));
}

export function formatLongDate(iso: string) {
  return formatDate(iso, { day: "numeric", month: "long", year: "numeric" });
}

export function formatMonthYear(yearMonth: string) {
  const [year, month] = yearMonth.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(
    new Date(year, month - 1, 1),
  );
}

/**
 * Telefone para exibir: a API guarda só dígitos ("24999999116") e a tela mostra
 * "(24) 99999-9116" (ou "0800 123 4567"). O que não for telefone brasileiro volta como veio.
 */
export function formatPhone(value: string | null | undefined) {
  if (!value) return "";
  let d = value.replace(/\D/g, "");
  if (/^0[3589]00/.test(d) && d.length === 11) return `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}`;
  d = d.replace(/^0+/, "");
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return value;
}

export function hidePhone(value: string | null | undefined) {
  const f = formatPhone(value);
  return f ? f.replace(/\d(?=\d{0,3}$)/g, "•") : "";
}

export function formatDocument(value: string) {
  const d = value.replace(/\D/g, "");
  if (d.length === 11) return d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  if (d.length === 14) return d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
  return value;
}

export function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function truncate(text: string, max = 160) {
  const clean = text.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max).replace(/\s+\S*$/, "")}…`;
}

export function plural(n: number, singular: string, pluralForm?: string) {
  return n === 1 ? singular : pluralForm ?? `${singular}s`;
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export function linkWhatsApp(number: string, text: string) {
  const d = number.replace(/\D/g, "");
  const withCountry = d.startsWith("55") ? d : `55${d}`;
  return `https://api.whatsapp.com/send?phone=${withCountry}&text=${encodeURIComponent(text)}`;
}
