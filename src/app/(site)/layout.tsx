import Link from "next/link";
import type { CSSProperties } from "react";
import { BotaoCookies, Consentimento } from "@/components/Consentimento";
import { Icone } from "@/components/Icone";
import { getConfig } from "@/lib/dados";
import { linkGeral, telefoneLegivel, textoSobre } from "@/lib/formato";
import "./site.css";

export default async function LayoutSite({ children }: { children: React.ReactNode }) {
  const c = await getConfig();
  const { contato: t, aparencia: a, privacidade: p } = c;
  const mede = !!(p.googleAnalytics || p.metaPixel);
  return (
    <div className="site" data-tema={a.tema} style={{ "--destaque": a.corDestaque, "--sobre-destaque": textoSobre(a.corDestaque) } as CSSProperties}>
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>
      {a.aviso && <p className="aviso">{a.aviso}</p>}
      {children}
      <footer className="rodape">
        <div className="miolo rodape-grade">
          <img src="/brand/logo-escuro.svg" alt="Jota Auto" width={218} height={66} />
          <nav aria-label="Rodapé">
            <Link href="/">Início</Link><Link href="/catalogo">Catálogo</Link><Link href="/privacidade">Privacidade e LGPD</Link>
            {mede && <BotaoCookies />}
          </nav>
          <div className="rodape-contato">
            <a href={linkGeral(c)} target="_blank" rel="noopener"><Icone nome="whatsapp" /> {telefoneLegivel(t.whatsapp)}</a>
            {t.instagram && <a href={`https://www.instagram.com/${t.instagram}/`} target="_blank" rel="noopener"><Icone nome="instagram" /> @{t.instagram}</a>}
          </div>
        </div>
        <p className="miolo rodape-legal">
          © {new Date().getFullYear()} {p.razaoSocial || "Jota Auto"}{p.cnpj && `, CNPJ ${p.cnpj}`}. Fotos e valores podem mudar sem aviso. Confirme com o atendente.
        </p>
      </footer>
      {mede && <Consentimento ga={p.googleAnalytics} pixel={p.metaPixel} />}
    </div>
  );
}
