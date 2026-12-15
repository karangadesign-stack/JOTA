import Link from "next/link";
import type { Carroceria, Foto as TFoto, Status } from "@/lib/tipos";
import { Foto } from "./Foto";
import { Icone } from "./Icone";

/** Só o que o cartão mostra. O veículo completo não vai para o navegador. */
export type ItemCatalogo = {
  id: string; slug: string; marca: string; modelo: string; versao: string; ano: string; anoModelo: number; preco: number | null; precoTexto: string | null;
  km: number; kmTexto: string; cambio: string; combustivel: string; carroceria: Carroceria; status: Status; foto?: TFoto; whatsapp: string;
};

export function Cartao({ v, prioridade, sizes = "(min-width: 1000px) 33vw, (min-width: 620px) 50vw, 100vw" }: { v: ItemCatalogo; prioridade?: boolean; sizes?: string }) {
  return (
    <article className="cartao" data-status={v.status}>
      <div className="cartao-foto">
        <Foto foto={v.foto} tipo={v.carroceria} alt={`${v.marca} ${v.modelo} ${v.anoModelo}`} sizes={sizes} prioridade={prioridade} />
        {v.status === "reservado" && <span className="selo">Reservado</span>}
        {v.status === "vendido" && <span className="selo selo-vendido">Vendido</span>}
        {v.precoTexto && v.status !== "vendido" && <p className="etiqueta">{v.precoTexto}</p>}
      </div>
      <h3><Link href={`/veiculo/${v.slug}`}><strong>{v.marca} {v.modelo}</strong> <span>{v.versao}</span></Link></h3>
      <p className="cartao-dados">{v.ano}<i />{v.kmTexto}<i />{v.cambio}</p>
      <a className="cartao-zap" href={v.whatsapp} target="_blank" rel="noopener">
        <Icone nome="whatsapp" tamanho={20} /><span>{v.status === "vendido" ? "Quero um parecido" : "Tenho interesse"}</span>
        <span className="so-leitor"> no {v.marca} {v.modelo}, abre o WhatsApp</span>
      </a>
    </article>
  );
}
