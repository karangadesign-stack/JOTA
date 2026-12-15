"use client";
import { useRef, useState } from "react";
import { mensagemVeiculo } from "@/lib/formato";
import { VARIAVEIS, type Config, type Veiculo } from "@/lib/tipos";
import { Area } from "./Formulario";

type Exemplo = Pick<Veiculo, "marca" | "modelo" | "versao" | "anoFabricacao" | "anoModelo" | "preco" | "slug">;
const ITENS = [
  ["geral", "Atendimento geral", "Usada nos botões que não são de um carro específico."],
  ["veiculo", "Interesse em um veículo", "Usada em “Tenho interesse”, no catálogo e na página do carro."],
  ["vendido", "Veículo já vendido", "Usada em “Quero um parecido”."],
] as const;

export function Mensagens({ config, exemplo, site }: { config: Config; exemplo: Exemplo; site: string }) {
  const [m, setM] = useState({ geral: config.whatsapp.geral, veiculo: config.whatsapp.veiculo, vendido: config.whatsapp.vendido });
  const raiz = useRef<HTMLDivElement>(null);
  function inserir(k: keyof typeof m, texto: string) {
    const a = raiz.current?.querySelector<HTMLTextAreaElement>(`#${k}`);
    const [i, f] = [a?.selectionStart ?? m[k].length, a?.selectionEnd ?? m[k].length];
    setM({ ...m, [k]: m[k].slice(0, i) + texto + m[k].slice(f) });
    requestAnimationFrame(() => { a?.focus(); a?.setSelectionRange(i + texto.length, i + texto.length); });
  }
  const previa = (k: keyof typeof m) => k === "geral" ? m.geral
    : mensagemVeiculo({ ...exemplo, mensagem: "", status: k === "vendido" ? "vendido" : "disponivel" }, { ...config, whatsapp: { ...config.whatsapp, ...m } }, site);
  return (
    <div ref={raiz}>
      {ITENS.map(([k, nome, ajuda]) => (
        <fieldset key={k}><legend>{nome}</legend>
          <div className="mensagem">
            <div><Area nome={k} rotulo="Texto da mensagem" ajuda={ajuda} value={m[k]} onChange={(e) => setM({ ...m, [k]: e.target.value })} rows={5} maxLength={600} />
              {k !== "geral" && <div className="fichas" role="group" aria-label="Inserir dado do veículo">{VARIAVEIS.map((x) => <button type="button" key={x} onClick={() => inserir(k, x)}>{x}</button>)}</div>}</div>
            <div className="previa"><span>Como o cliente envia</span><p>{previa(k)}</p></div>
          </div>
        </fieldset>
      ))}
    </div>
  );
}
