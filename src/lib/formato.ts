import type { Config, Veiculo } from "./tipos";

type ParaNome = Pick<Veiculo, "marca" | "modelo" | "versao" | "anoModelo">;
export const nomeVeiculo = (v: ParaNome) => [v.marca, v.modelo, v.versao, v.anoModelo].filter(Boolean).join(" ");
export const anos = (v: Pick<Veiculo, "anoFabricacao" | "anoModelo">) => `${v.anoFabricacao}/${v.anoModelo}`;
export const km = (n: number) => (n === 0 ? "0 km" : `${n.toLocaleString("pt-BR")} km`);
export const preco = (centavos: number | null) =>
  centavos === null
    ? "Sob consulta"
    : (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: centavos % 100 ? 2 : 0, maximumFractionDigits: 2 });

export const soDigitos = (s: string) => s.replace(/\D/g, "");

/** "134.900", "134.900,50", "R$ 134900" e "134900.50" viram centavos. Vazio vira null. */
export function lerPreco(s: string): number | null {
  const l = s.replace(/[^\d.,]/g, "");
  if (!l) return null;
  const decimal = l.match(/[.,](\d{1,2})$/);
  const inteiro = soDigitos(decimal ? l.slice(0, -decimal[0].length) : l);
  return Number(inteiro || 0) * 100 + (decimal ? Number(decimal[1].padEnd(2, "0")) : 0);
}
/** Centavos de volta para o texto de um campo de formulário. */
export const valorCampo = (centavos: number | null | undefined) =>
  centavos == null ? "" : (centavos / 100).toLocaleString("pt-BR", { minimumFractionDigits: centavos % 100 ? 2 : 0 });

/** Aceita "(98) 98404-4371", "98 984044371" ou "+55 98..." e devolve 5598984044371. */
export function normalizaWhatsapp(s: string) {
  const internacional = s.trim().startsWith("+");
  const d = soDigitos(s).replace(/^0+/, "");
  return !internacional && (d.length === 10 || d.length === 11) ? `55${d}` : d;
}
export function telefoneLegivel(n: string) {
  const m = n.match(/^55(\d{2})(\d{4,5})(\d{4})$/);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : `+${n}`;
}
export const normalizaInstagram = (s: string) => s.trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "").replace(/^@/, "").replace(/[/?].*$/, "");

type ParaMensagem = ParaNome & Pick<Veiculo, "slug" | "anoFabricacao" | "preco" | "status" | "mensagem">;
export function mensagemVeiculo(v: ParaMensagem, c: Config, site: string) {
  const modelo = v.status === "vendido" ? c.whatsapp.vendido : v.mensagem || c.whatsapp.veiculo;
  const valores: Record<string, string> = {
    veiculo: nomeVeiculo(v), marca: v.marca, modelo: v.modelo, versao: v.versao, ano: anos(v),
    // Com os preços ocultos no site, a mensagem também não pode revelar o valor.
    preco: c.aparencia.mostrarPrecos ? preco(v.preco) : "Sob consulta", link: `${site}/veiculo/${v.slug}`,
  };
  return modelo.replace(/\{(\w+)\}/g, (inteiro, chave) => valores[chave] ?? inteiro).trim();
}
export const linkWhatsapp = (numero: string, mensagem: string) => `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
export const linkGeral = (c: Config) => linkWhatsapp(c.contato.whatsapp, c.whatsapp.geral);
export const linkVeiculo = (v: ParaMensagem, c: Config, site: string) => linkWhatsapp(c.contato.whatsapp, mensagemVeiculo(v, c, site));

export const criaSlug = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

/** Preto ou branco, o que tiver mais contraste sobre a cor escolhida no painel. */
export function textoSobre(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#0a0a0a" : "#ffffff";
}
