"use client";
import { useRef, useState } from "react";
import { Icone } from "@/components/Icone";
import { lerPreco, preco, valorCampo } from "@/lib/formato";
import { DOCUMENTO_MAX, DOCUMENTO_PARTE, type DadosPrivados, type Documento } from "@/lib/tipos";
import { Area, Campo } from "./Formulario";

const tamanho = (b: number) => (b < 1_000_000 ? `${Math.max(1, Math.round(b / 1000))} KB` : `${(b / 1_000_000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} MB`);

export function Privado({ d }: { d?: DadosPrivados }) {
  return (
    <section className="privado" aria-labelledby="privado-titulo">
      <header><Icone nome="cadeado" tamanho={26} /><div><h2 id="privado-titulo">Só para você</h2><p>Nada desta parte aparece no site. Só abre com o login do painel.</p></div></header>
      <Custos custo={d?.custo ?? null} iniciais={d?.gastos ?? []} />
      <fieldset><legend>Documentos do veículo</legend><p className="ajuda">CRLV, recibo, laudo, notas. PDF ou foto, até 20 MB cada.</p><Documentos iniciais={d?.documentos ?? []} /></fieldset>
      <fieldset><legend>Observações</legend><div className="campos"><Area nome="observacoes" rotulo="Anotações internas" defaultValue={d?.observacoes} rows={5} /></div></fieldset>
    </section>
  );
}

function Custos({ custo, iniciais }: { custo: number | null; iniciais: DadosPrivados["gastos"] }) {
  const proximo = useRef(iniciais.length);
  const [compra, setCompra] = useState(valorCampo(custo));
  const [gastos, setGastos] = useState(() => iniciais.map((g, i) => ({ chave: i, data: g.data, descricao: g.descricao, valor: valorCampo(g.valor) })));
  const mudar = (chave: number, campo: "data" | "descricao" | "valor", x: string) => setGastos((l) => l.map((g) => (g.chave === chave ? { ...g, [campo]: x } : g)));
  const soma = gastos.reduce((t, g) => t + (lerPreco(g.valor) ?? 0), 0);
  return (
    <fieldset><legend>Custos</legend>
      <div className="campos"><Campo nome="custo" rotulo="Valor de compra (R$)" ajuda="Quanto você pagou pelo veículo." inputMode="decimal" autoComplete="off" value={compra} onChange={(e) => setCompra(e.target.value)} /></div>
      <h3>Gastos</h3>
      {!gastos.length && <p className="ajuda">Revisão, pneus, funilaria, documentação e outros serviços.</p>}
      <ul className="gastos">{gastos.map((g, i) => (
        <li key={g.chave}>
          <Campo nome={`gasto-${i}-descricao`} rotulo="Serviço ou peça" autoComplete="off" value={g.descricao} onChange={(e) => mudar(g.chave, "descricao", e.target.value)} />
          <Campo nome={`gasto-${i}-data`} rotulo="Data" type="date" value={g.data} onChange={(e) => mudar(g.chave, "data", e.target.value)} />
          <Campo nome={`gasto-${i}-valor`} rotulo="Valor (R$)" inputMode="decimal" autoComplete="off" value={g.valor} onChange={(e) => mudar(g.chave, "valor", e.target.value)} />
          <button type="button" className="tirar" aria-label={`Tirar gasto ${g.descricao || i + 1}`} onClick={() => setGastos((l) => l.filter((x) => x.chave !== g.chave))}><Icone nome="lixo" tamanho={20} /></button>
        </li>))}</ul>
      <button type="button" className="secundario" onClick={() => { const chave = proximo.current++; setGastos((l) => [...l, { chave, data: "", descricao: "", valor: "" }]); }}><Icone nome="mais" tamanho={20} />Adicionar gasto</button>
      <dl className="total" aria-live="polite"><div><dt>Gastos</dt><dd>{preco(soma)}</dd></div><div><dt>Total investido</dt><dd>{preco((lerPreco(compra) ?? 0) + soma)}</dd></div></dl>
    </fieldset>
  );
}

async function enviarDocumento(a: File): Promise<Documento> {
  if (a.size > DOCUMENTO_MAX) throw new Error("o documento passa de 20 MB.");
  let doc: Documento | undefined;
  for (let parte = 0; parte === 0 || parte * DOCUMENTO_PARTE < a.size; parte++) {
    const f = new FormData();
    if (doc) { f.set("id", doc.id); f.set("parte", String(parte)); }
    else { f.set("nome", a.name); f.set("tamanho", String(a.size)); }
    f.set("dados", a.slice(parte * DOCUMENTO_PARTE, (parte + 1) * DOCUMENTO_PARTE));
    const r = await fetch("/api/admin/documentos", { method: "POST", body: f });
    const j = await r.json().catch(() => ({ erro: "O servidor recusou o documento." }));
    if (!r.ok) throw new Error(j.erro);
    doc = j;
  }
  return doc!;
}

function Documentos({ iniciais }: { iniciais: Documento[] }) {
  const [docs, setDocs] = useState(iniciais);
  const [enviando, setEnviando] = useState(0);
  const [erros, setErros] = useState<string[]>([]);
  async function enviar(entrada: HTMLInputElement) {
    const arquivos = [...(entrada.files ?? [])];
    setErros([]);
    setEnviando(arquivos.length);
    for (const a of arquivos) {
      try { const d = await enviarDocumento(a); setDocs((l) => [...l, d]); }
      catch (e) { setErros((l) => [...l, `${a.name}: ${e instanceof TypeError ? "sem conexão com o servidor." : (e as Error).message}`]); }
      setEnviando((n) => n - 1);
    }
    entrada.value = "";
  }
  return (
    <div className="documentos">
      <input type="hidden" name="documentos" value={docs.map((d) => d.id).join(",")} />
      {enviando > 0 && <input type="hidden" name="enviandoDocumentos" value="1" />}
      {docs.length > 0 && <ul>{docs.map((d) => (
        <li key={d.id}><Icone nome="arquivo" /><a href={`/api/admin/documentos/${d.id}`} target="_blank">{d.nome}</a><span>{tamanho(d.tamanho)}</span>
          <button type="button" className="tirar" aria-label={`Tirar ${d.nome}`} onClick={() => setDocs((l) => l.filter((x) => x.id !== d.id))}><Icone nome="lixo" tamanho={20} /></button></li>))}</ul>}
      <label className="anexar"><input className="so-leitor" type="file" multiple accept="application/pdf,image/jpeg,image/png,image/webp" disabled={enviando > 0} onChange={(e) => enviar(e.target)} />
        <Icone nome="mais" /><strong>{enviando ? `Enviando ${enviando}…` : "Anexar documento"}</strong></label>
      {erros.length > 0 && <div role="alert">{erros.map((e) => <p className="erro-campo" key={e}>{e}</p>)}</div>}
      <p className="ajuda">Anexos novos e retirados só valem depois de salvar. O documento retirado é apagado de vez.</p>
    </div>
  );
}
