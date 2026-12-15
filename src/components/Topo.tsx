import Link from "next/link";
import { Icone } from "./Icone";

export function Topo({ whatsapp, escuro }: { whatsapp: string; escuro: boolean }) {
  return (
    <header className="topo">
      <div className="miolo">
        <Link href="/" aria-label="Jota Auto, página inicial"><img src={`/brand/logo-${escuro ? "escuro" : "claro"}.svg`} alt="" width={165} height={50} /></Link>
        <nav aria-label="Principal"><Link href="/catalogo">Catálogo</Link><a href={whatsapp} target="_blank" rel="noopener"><Icone nome="whatsapp" tamanho={20} /><span>Atendimento</span></a></nav>
      </div>
    </header>
  );
}
