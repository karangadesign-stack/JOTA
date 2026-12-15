import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cartao } from "@/components/Cartao";
import { Galeria } from "@/components/Galeria";
import { Icone } from "@/components/Icone";
import { Topo } from "@/components/Topo";
import { paraCartao } from "@/lib/cartoes";
import { getConfig, listarPublicos, SITE } from "@/lib/dados";
import { anos, km, linkGeral, linkVeiculo, nomeVeiculo, preco } from "@/lib/formato";

type Props = { params: Promise<{ slug: string }> };
const buscar = async (p: Props["params"]) => {
  const { slug } = await p;
  return (await listarPublicos()).find((v) => v.slug === slug) ?? notFound();
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const v = await buscar(params);
  const c = await getConfig();
  const description = [c.aparencia.mostrarPrecos && preco(v.preco), km(v.km), v.cambio, v.combustivel, v.cor].filter(Boolean).join(", ");
  return {
    title: nomeVeiculo(v), description, alternates: { canonical: `/veiculo/${v.slug}` },
    openGraph: { title: nomeVeiculo(v), description, url: `/veiculo/${v.slug}`, ...(v.fotos[0] && { images: [{ url: `/midia/${v.fotos[0].id}`, width: v.fotos[0].largura, height: v.fotos[0].altura }] }) },
  };
}

export default async function PaginaVeiculo({ params }: Props) {
  const v = await buscar(params);
  const [c, todos] = await Promise.all([getConfig(), listarPublicos()]);
  const zap = linkVeiculo(v, c, SITE);
  const vendido = v.status === "vendido";
  const outros = todos.filter((o) => o.id !== v.id && o.status !== "vendido")
    .sort((a, b) => Number(b.carroceria === v.carroceria) - Number(a.carroceria === v.carroceria)).slice(0, 3);
  const ficha: [string, string | number | null][] = [
    ["Ano", anos(v)], ["Quilometragem", km(v.km)], ["Câmbio", v.cambio], ["Combustível", v.combustivel], ["Carroceria", v.carroceria],
    ["Cor", v.cor], ["Portas", v.portas], ["Final da placa", v.finalPlaca],
  ];
  const textoBotao = vendido ? "Quero um parecido" : "Tenho interesse neste carro";
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Car", name: nomeVeiculo(v), url: `${SITE}/veiculo/${v.slug}`, brand: { "@type": "Brand", name: v.marca }, model: v.modelo,
    vehicleModelDate: String(v.anoModelo), color: v.cor || undefined, fuelType: v.combustivel, vehicleTransmission: v.cambio,
    mileageFromOdometer: { "@type": "QuantitativeValue", value: v.km, unitCode: "KMT" }, image: v.fotos.map((f) => `${SITE}/midia/${f.id}`),
    ...(v.preco !== null && { offers: { "@type": "Offer", price: (v.preco / 100).toFixed(2), priceCurrency: "BRL", availability: `https://schema.org/${vendido ? "SoldOut" : "InStock"}` } }),
  };
  return (
    <>
      <Topo whatsapp={linkGeral(c)} escuro={c.aparencia.tema === "escuro"} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <main id="conteudo" className="veiculo miolo">
        <Link className="voltar" href="/catalogo"><Icone nome="voltar" tamanho={18} /> Catálogo</Link>
        <div className="veiculo-grade">
          <Galeria fotos={v.fotos} tipo={v.carroceria} nome={`${v.marca} ${v.modelo}`} />
          <div className="resumo">
            {v.status !== "disponivel" && <span className={`selo ${vendido ? "selo-vendido" : ""}`}>{vendido ? "Vendido" : "Reservado"}</span>}
            <h1><strong>{v.marca} {v.modelo}</strong> <span>{v.versao}</span></h1>
            {c.aparencia.mostrarPrecos && !vendido && <p className="preco">{preco(v.preco)}</p>}
            <a className="botao botao-catalogo" href={zap} target="_blank" rel="noopener"><Icone nome="whatsapp" tamanho={26} /><span>{textoBotao}</span></a>
            <p className="nota">O WhatsApp abre com o nome deste carro na mensagem.</p>
            <dl className="ficha">{ficha.filter(([, x]) => x !== "" && x !== null).map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}</dl>
          </div>
          {(v.descricao || v.opcionais.length > 0) && (
            <div className="detalhes">
              {v.opcionais.length > 0 && <section><h2>Opcionais</h2><ul>{v.opcionais.map((o) => <li key={o}>{o}</li>)}</ul></section>}
              {v.descricao && <section><h2>Sobre este carro</h2><p className="quebra">{v.descricao}</p></section>}
            </div>
          )}
        </div>
        {outros.length > 0 && <section className="faixa"><h2 className="outros"><strong>Veja também</strong></h2><div className="grade" data-colunas={c.aparencia.colunasCelular}>{outros.map((o) => <Cartao key={o.id} v={paraCartao(o, c)} />)}</div></section>}
      </main>
      <div className="barra-zap">
        <p><strong>{v.marca} {v.modelo}</strong>{c.aparencia.mostrarPrecos && !vendido && <span>{preco(v.preco)}</span>}</p>
        <a className="botao botao-catalogo" href={zap} target="_blank" rel="noopener" aria-label={`${textoBotao}, abre o WhatsApp`}><Icone nome="whatsapp" /><span>WhatsApp</span></a>
      </div>
    </>
  );
}
