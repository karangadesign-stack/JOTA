import type { Metadata } from "next";
import { Icone } from "@/components/Icone";
import { ListaCatalogo } from "@/components/ListaCatalogo";
import { Topo } from "@/components/Topo";
import { paraCartao } from "@/lib/cartoes";
import { getConfig, listarPublicos } from "@/lib/dados";
import { linkGeral } from "@/lib/formato";

export const metadata: Metadata = { title: "Catálogo de veículos", alternates: { canonical: "/catalogo" } };

export default async function Catalogo({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [c, veiculos, busca] = await Promise.all([getConfig(), listarPublicos(), searchParams]);
  const inicial = Object.fromEntries(Object.entries(busca).map(([k, v]) => [k, Array.isArray(v) ? v[0] : (v ?? "")]));
  const zap = linkGeral(c);
  return (
    <>
      <Topo whatsapp={zap} escuro={c.aparencia.tema === "escuro"} />
      <main id="conteudo" className="apos-capa catalogo">
        <ListaCatalogo itens={veiculos.map((v) => paraCartao(v, c))} inicial={inicial} colunas={c.aparencia.colunasCelular} comPreco={c.aparencia.mostrarPrecos} zap={zap} />
        {c.whatsapp.botaoFlutuante && <div className="flutua-trilho"><a className="flutua" href={zap} target="_blank" rel="noopener" aria-label="Falar no WhatsApp"><Icone nome="whatsapp" tamanho={28} /></a></div>}
      </main>
    </>
  );
}
