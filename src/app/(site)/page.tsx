import Link from "next/link";
import { Cartao } from "@/components/Cartao";
import { Icone } from "@/components/Icone";
import { Silhueta } from "@/components/Silhueta";
import { SlideCapa } from "@/components/SlideCapa";
import { paraCartao } from "@/lib/cartoes";
import { getConfig, listarPublicos, SITE } from "@/lib/dados";
import { linkGeral, mensagemVeiculo, telefoneLegivel } from "@/lib/formato";

export default async function Inicio() {
  const [c, veiculos] = await Promise.all([getConfig(), listarPublicos()]);
  const { aparencia: a, contato: t } = c;
  const aVenda = veiculos.filter((v) => v.status !== "vendido");
  const destaques = aVenda.filter((v) => v.destaque).slice(0, 5);
  const vitrine = destaques.length ? destaques : aVenda.slice(0, 3);
  const exemplo = vitrine[0];
  // Só os disponíveis (sem reservados nem vendidos), com os que já têm foto na frente.
  const slides = veiculos.filter((v) => v.status === "disponivel").sort((x, y) => Number(y.fotos.length > 0) - Number(x.fotos.length > 0));
  const zap = linkGeral(c);
  return (
    <main id="conteudo">
      <section className="capa" data-foto={!!a.capa} data-slide={slides.length > 0}>
        <div className="capa-plano">
          {a.capa ? <img src={`/midia/${a.capa}`} alt="" fetchPriority="high" /> : <img className="capa-anel" src="/brand/simbolo-escuro.svg" alt="" />}
        </div>
        <div className="capa-faixa" aria-hidden="true" />
        {!slides.length && !a.capa && <Silhueta tipo="SUV" className="capa-carro" />}
        <div className="miolo capa-conteudo">
          <picture className="capa-logo">
            <source media="(min-width: 900px)" srcSet={`/brand/logo-${a.tema === "escuro" ? "escuro" : "claro"}.svg`} />
            <img src="/brand/logo-escuro.svg" alt="Jota Auto" width={218} height={66} />
          </picture>
          {slides.length > 0 && <SlideCapa itens={slides.map((v) => paraCartao(v, c))} />}
          <div className="capa-texto">
            {a.boasVindas && <p className="capa-ola">{a.boasVindas}</p>}
            <h1><strong>{a.tituloForte}</strong> {a.tituloLeve && <span>{a.tituloLeve}</span>}</h1>
            {a.subtitulo && <p className="capa-sub">{a.subtitulo}</p>}
            <div className="capa-acoes">
              <Link className="botao botao-catalogo" href="/catalogo"><span>{a.botaoCatalogo}</span><Icone nome="seta" tamanho={28} /></Link>
              <a className="botao botao-escuro" href={zap} target="_blank" rel="noopener"><Icone nome="whatsapp" /><span>WhatsApp</span></a>
              {t.instagram && <a className="botao botao-linha" href={`https://www.instagram.com/${t.instagram}/`} target="_blank" rel="noopener"><Icone nome="instagram" /><span>Instagram</span></a>}
            </div>
          </div>
        </div>
      </section>

      <div className="apos-capa">
        {a.mostrarDestaques && vitrine.length > 0 && (
          <section className="faixa miolo">
            <div className="titulo-linha"><h2><strong>Destaques</strong> da loja</h2></div>
            <div className="vitrine" data-total={vitrine.length}>
              {vitrine.map((v, i) => <Cartao key={v.id} v={paraCartao(v, c)} sizes={i ? undefined : "(min-width: 1000px) 60vw, 100vw"} />)}
              <Link className="bloco-todos" href="/catalogo"><span><strong>{aVenda.length}</strong> {aVenda.length === 1 ? "veículo" : "veículos"} no catálogo</span><span>Ver todos <Icone nome="seta" /></span></Link>
            </div>
          </section>
        )}

        {a.mostrarComoFunciona && exemplo && (
          <section className="como">
            <div className="miolo como-grade">
              <div>
                <h2><strong>Gostou de um carro?</strong> A conversa já começa pronta</h2>
                <ol>
                  <li><strong>Escolha no catálogo.</strong> Veja fotos, quilometragem e opcionais de cada veículo.</li>
                  <li><strong>Toque em “Tenho interesse”.</strong> O WhatsApp abre com o nome do carro na mensagem.</li>
                  <li><strong>Combine com o atendente.</strong> Tire dúvidas e marque uma visita para ver o carro.</li>
                </ol>
              </div>
              <figure className="conversa">
                <figcaption>Exemplo da mensagem enviada</figcaption>
                <p>{mensagemVeiculo(exemplo, c, SITE)}</p>
              </figure>
            </div>
          </section>
        )}

        {a.mostrarContato && (
          <section className="contato">
            <div className="miolo contato-grade">
              <h2><strong>Fale com a gente</strong></h2>
              <a className="contato-fone" href={zap} target="_blank" rel="noopener">{telefoneLegivel(t.whatsapp)}<small>Abrir conversa no WhatsApp</small></a>
              <ul>
                {t.endereco && <li><Icone nome="local" /><span>{t.endereco}{t.mapa && <><br /><a href={t.mapa} target="_blank" rel="noopener">Ver no mapa</a></>}</span></li>}
                {t.horario && <li><Icone nome="relogio" /><span className="quebra">{t.horario}</span></li>}
                {t.email && <li><Icone nome="email" /><a href={`mailto:${t.email}`}>{t.email}</a></li>}
                {t.instagram && <li><Icone nome="instagram" /><a href={`https://www.instagram.com/${t.instagram}/`} target="_blank" rel="noopener">@{t.instagram}</a></li>}
              </ul>
            </div>
          </section>
        )}
        {c.whatsapp.botaoFlutuante && <div className="flutua-trilho"><a className="flutua" href={zap} target="_blank" rel="noopener" aria-label="Falar no WhatsApp"><Icone nome="whatsapp" tamanho={28} /></a></div>}
      </div>
    </main>
  );
}
