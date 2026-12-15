import "server-only";
import type { ItemCatalogo } from "@/components/Cartao";
import { SITE } from "./dados";
import { anos, km, linkVeiculo, preco } from "./formato";
import type { Config, Veiculo } from "./tipos";

export const paraCartao = (v: Veiculo, c: Config): ItemCatalogo => ({
  id: v.id, slug: v.slug, marca: v.marca, modelo: v.modelo, versao: v.versao, ano: anos(v), anoModelo: v.anoModelo, preco: v.preco,
  precoTexto: c.aparencia.mostrarPrecos ? preco(v.preco) : null, km: v.km, kmTexto: km(v.km), cambio: v.cambio, combustivel: v.combustivel,
  carroceria: v.carroceria, status: v.status, foto: v.fotos[0], whatsapp: linkVeiculo(v, c, SITE),
});
