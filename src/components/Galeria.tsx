"use client";
import { useRef, useState } from "react";
import type { Foto as TFoto } from "@/lib/tipos";
import { Foto } from "./Foto";
import { Icone } from "./Icone";

export function Galeria({ fotos, tipo, nome }: { fotos: TFoto[]; tipo: string; nome: string }) {
  const trilho = useRef<HTMLDivElement>(null);
  const [atual, setAtual] = useState(0);
  const ir = (i: number) => trilho.current?.scrollTo({ left: trilho.current.clientWidth * i, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  if (!fotos.length) return <div className="galeria"><div className="galeria-trilho"><div><Foto tipo={tipo} alt="" sizes="100vw" /></div></div></div>;
  return (
    <div className="galeria" role="group" aria-label={`Fotos do ${nome}`}>
      <div className="galeria-trilho" ref={trilho} tabIndex={0} onScroll={(e) => setAtual(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {fotos.map((f, i) => <div key={f.id}><Foto foto={f} tipo={tipo} alt={`${nome}, foto ${i + 1} de ${fotos.length}`} sizes="(min-width: 1000px) 60vw, 100vw" prioridade={i === 0} /></div>)}
      </div>
      {fotos.length > 1 && (
        <>
          <p className="galeria-conta">{atual + 1}/{fotos.length}</p>
          <button type="button" className="galeria-seta" aria-label="Foto anterior" disabled={atual === 0} onClick={() => ir(atual - 1)}><Icone nome="voltar" /></button>
          <button type="button" className="galeria-seta galeria-prox" aria-label="Próxima foto" disabled={atual === fotos.length - 1} onClick={() => ir(atual + 1)}><Icone nome="seta" /></button>
          <div className="miniaturas">{fotos.map((f, i) => <button type="button" key={f.id} aria-label={`Ver foto ${i + 1}`} aria-current={i === atual} onClick={() => ir(i)}><img src={`/midia/${f.id}?t=p`} alt="" loading="lazy" /></button>)}</div>
        </>
      )}
    </div>
  );
}
