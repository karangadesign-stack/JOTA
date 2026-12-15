"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ItemCatalogo } from "./Cartao";
import { Foto } from "./Foto";
import { Icone } from "./Icone";

const TEMPO = 4500;

/** Veículos disponíveis na tela de boas-vindas. Passa sozinho até o visitante tocar, arrastar ou pausar. */
export function SlideCapa({ itens }: { itens: ItemCatalogo[] }) {
  const trilho = useRef<HTMLDivElement>(null);
  const emFoco = useRef(false);
  const [atual, setAtual] = useState(0);
  const [tocando, setTocando] = useState(false);
  const total = itens.length;

  function ir(i: number) {
    const t = trilho.current;
    if (!t) return;
    const alvo = (i + total) % total;
    // Ao voltar do último para o primeiro, troca direto em vez de rebobinar tudo.
    const suave = Math.abs(alvo - Math.round(t.scrollLeft / t.clientWidth)) === 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    t.scrollTo({ left: alvo * t.clientWidth, behavior: suave ? "smooth" : "instant" });
  }

  useEffect(() => { setTocando(total > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches); }, [total]);
  useEffect(() => {
    const t = trilho.current;
    if (!tocando || !t) return;
    let visivel = true;
    const vigia = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }, { threshold: 0.4 });
    vigia.observe(t);
    const relogio = setInterval(() => {
      if (visivel && !document.hidden && !emFoco.current) ir(Math.round(t.scrollLeft / t.clientWidth) + 1);
    }, TEMPO);
    return () => { clearInterval(relogio); vigia.disconnect(); };
  }, [tocando, total]);

  const manual = (d: number) => { setTocando(false); ir(atual + d); };
  return (
    <section className="slide" aria-roledescription="carrossel" aria-label="Veículos disponíveis"
      onMouseEnter={() => { emFoco.current = true; }} onMouseLeave={() => { emFoco.current = false; }}
      onFocus={() => { emFoco.current = true; }} onBlur={() => { emFoco.current = false; }}>
      <div className="slide-trilho" ref={trilho} onTouchStart={() => setTocando(false)} onWheel={(e) => { if (Math.abs(e.deltaX) > 4) setTocando(false); }}
        onScroll={(e) => setAtual(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {itens.map((v, i) => (
          <Link key={v.id} href={`/veiculo/${v.slug}`} prefetch={false} draggable={false}>
            <Foto foto={v.foto} tipo={v.carroceria} alt="" sizes="(min-width: 900px) 46vw, 100vw" prioridade={i === 0} />
            <span className="slide-legenda">
              <span><strong>{v.marca} {v.modelo}</strong><span>{v.ano}, {v.kmTexto}</span></span>
              {v.precoTexto && <b>{v.precoTexto}</b>}
            </span>
          </Link>
        ))}
      </div>
      {total > 1 && (
        <div className="slide-controles">
          <span><span className="so-leitor">Veículo </span>{atual + 1}/{total}</span>
          <button type="button" className="slide-seta" aria-label="Veículo anterior" onClick={() => manual(-1)}><Icone nome="voltar" tamanho={20} /></button>
          <button type="button" aria-label={tocando ? "Pausar slides" : "Passar slides automaticamente"} onClick={() => setTocando(!tocando)}><Icone nome={tocando ? "pausar" : "tocar"} tamanho={20} /></button>
          <button type="button" className="slide-seta" aria-label="Próximo veículo" onClick={() => manual(1)}><Icone nome="seta" tamanho={20} /></button>
        </div>
      )}
    </section>
  );
}
