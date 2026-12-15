"use client";
import { useEffect, useMemo, useState } from "react";
import { Cartao, type ItemCatalogo } from "./Cartao";
import { Icone } from "./Icone";

const FAIXAS = [50, 75, 100, 150, 200, 300];
const VAZIO = { q: "", marca: "", tipo: "", cambio: "", ate: "", ordem: "" };
type Filtros = typeof VAZIO;
const limpo = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const unicos = (l: string[]) => [...new Set(l)].sort((a, b) => a.localeCompare(b, "pt-BR"));

export function ListaCatalogo({ itens, inicial, colunas, comPreco, zap }: { itens: ItemCatalogo[]; inicial: Record<string, string>; colunas: string; comPreco: boolean; zap: string }) {
  const [f, setF] = useState<Filtros>(() => Object.fromEntries(Object.entries(VAZIO).map(([k]) => [k, inicial[k] ?? ""])) as Filtros);
  const muda = (k: keyof Filtros) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }));
  const filtrando = Object.values(f).some(Boolean);

  // O endereço acompanha os filtros: dá para compartilhar a busca e voltar a ela.
  useEffect(() => {
    const p = new URLSearchParams(Object.entries(f).filter(([, v]) => v));
    window.history.replaceState(window.history.state, "", p.size ? `?${p}` : location.pathname);
  }, [f]);

  const lista = useMemo(() => {
    const termos = limpo(f.q).split(/\s+/).filter(Boolean);
    const teto = Number(f.ate) * 100_000;
    const r = itens.filter((v) =>
      (!f.marca || v.marca === f.marca) && (!f.tipo || v.carroceria === f.tipo) && (!f.cambio || v.cambio === f.cambio) &&
      (!teto || !comPreco || (v.preco !== null && v.preco <= teto)) &&
      termos.every((t) => limpo(`${v.marca} ${v.modelo} ${v.versao} ${v.ano} ${v.combustivel} ${v.carroceria}`).includes(t)));
    // Vendidos ficam sempre no fim; "sob consulta" vai para o fim na ordem por preço.
    const chave: Record<string, (v: ItemCatalogo) => number> = { menor: (v) => v.preco ?? Infinity, maior: (v) => -(v.preco ?? -1), novo: (v) => -v.anoModelo, km: (v) => v.km };
    const k = chave[f.ordem];
    return [...r].sort((a, b) => Number(a.status === "vendido") - Number(b.status === "vendido") || (k ? (k(a) === k(b) ? 0 : k(a) - k(b)) : 0));
  }, [itens, f, comPreco]);

  const Seletor = ({ k, nome, opcoes }: { k: keyof Filtros; nome: string; opcoes: [string, string][] }) => (
    <label className="filtro" data-ativo={!!f[k]}><span className="so-leitor">{nome}</span>
      <select value={f[k]} onChange={muda(k)}><option value="">{nome}</option>{opcoes.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
    </label>
  );
  const pares = (l: string[]) => unicos(l).map((x) => [x, x] as [string, string]);

  return (
    <>
      <div className="miolo catalogo-topo">
        <h1><strong>Catálogo</strong> de veículos</h1>
        <label className="busca"><Icone nome="busca" /><span className="so-leitor">Buscar por marca, modelo ou ano</span>
          <input type="search" value={f.q} onChange={muda("q")} placeholder="Marca, modelo ou ano" enterKeyHint="search" />
        </label>
      </div>
      <div className="filtros"><div className="miolo">
        {Seletor({ k: "marca", nome: "Marca", opcoes: pares(itens.map((v) => v.marca)) })}
        {Seletor({ k: "tipo", nome: "Tipo", opcoes: pares(itens.map((v) => v.carroceria)) })}
        {comPreco && Seletor({ k: "ate", nome: "Preço", opcoes: FAIXAS.map((n) => [String(n), `Até R$ ${n} mil`]) })}
        {Seletor({ k: "cambio", nome: "Câmbio", opcoes: pares(itens.map((v) => v.cambio)) })}
        {Seletor({ k: "ordem", nome: "Ordenar", opcoes: [...(comPreco ? [["menor", "Menor preço"], ["maior", "Maior preço"]] as [string, string][] : []), ["novo", "Mais novo"], ["km", "Menor km"]] })}
        {filtrando && <button type="button" className="limpar" onClick={() => setF(VAZIO)}>Limpar</button>}
      </div></div>
      <div className="miolo">
        <p className="contagem" role="status">{lista.length} {lista.length === 1 ? "veículo" : "veículos"}</p>
        {lista.length ? (
          <div className="grade" data-colunas={colunas}>{lista.map((v, i) => <Cartao key={v.id} v={v} prioridade={i < 2} sizes={colunas === "2" ? "(min-width: 1000px) 33vw, 50vw" : undefined} />)}</div>
        ) : (
          <div className="vazio">
            <h2>{itens.length ? "Nenhum veículo com esses filtros" : "O catálogo está sendo atualizado"}</h2>
            <p>Conte no WhatsApp o que você procura e a gente avisa quando chegar.</p>
            <div>{filtrando && <button type="button" className="botao botao-linha" onClick={() => setF(VAZIO)}><span>Limpar filtros</span></button>}
              <a className="botao botao-escuro" href={zap} target="_blank" rel="noopener"><Icone nome="whatsapp" /><span>Falar no WhatsApp</span></a></div>
          </div>
        )}
      </div>
    </>
  );
}
