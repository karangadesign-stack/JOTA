import "server-only";
import { cache } from "react";
import type { Row } from "@libsql/client";
import { getDb } from "./db";
import { CONFIG_PADRAO, esquemaConfig, type Carroceria, type Config, type Foto, type Status, type Veiculo } from "./tipos";

export const SITE = (process.env.SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

export const getConfig = cache(async (): Promise<Config> => {
  const db = await getDb();
  const r = await db.execute("SELECT dados FROM configuracoes WHERE id = 1");
  if (!r.rows.length) return CONFIG_PADRAO;
  const salvo = JSON.parse(String(r.rows[0].dados));
  // Junta com o padrão, seção por seção: um campo novo ou inválido não derruba o resto dos ajustes.
  const secoes = Object.entries(CONFIG_PADRAO).map(([k, padrao]) => {
    const lido = esquemaConfig.shape[k as keyof Config].safeParse({ ...padrao, ...salvo[k] });
    if (!lido.success) console.error(`Ajustes de "${k}" inválidos, usando o padrão`, lido.error.issues);
    return [k, lido.success ? lido.data : padrao];
  });
  return Object.fromEntries(secoes) as Config;
});

function paraVeiculo(r: Row, fotos: Foto[]): Veiculo {
  return {
    id: String(r.id), slug: String(r.slug), marca: String(r.marca), modelo: String(r.modelo), versao: String(r.versao),
    anoFabricacao: Number(r.ano_fabricacao), anoModelo: Number(r.ano_modelo), preco: r.preco === null ? null : Number(r.preco), km: Number(r.km),
    cambio: String(r.cambio), combustivel: String(r.combustivel), carroceria: r.carroceria as Carroceria, cor: String(r.cor),
    portas: r.portas === null ? null : Number(r.portas), finalPlaca: String(r.final_placa), opcionais: JSON.parse(String(r.opcionais)),
    descricao: String(r.descricao), mensagem: String(r.mensagem), status: r.status as Status, destaque: !!r.destaque, exemplo: !!r.exemplo, fotos,
  };
}

/** Todos os veículos, inclusive rascunhos. Só para o painel. */
export const listarTodos = cache(async (): Promise<Veiculo[]> => {
  const db = await getDb();
  const [veiculos, fotos] = await db.batch(
    [
      `SELECT * FROM veiculos ORDER BY CASE status WHEN 'disponivel' THEN 0 WHEN 'reservado' THEN 1 WHEN 'rascunho' THEN 2 ELSE 3 END, destaque DESC, criado_em DESC`,
      `SELECT f.veiculo_id, m.id, m.largura, m.altura FROM veiculo_fotos f JOIN midias m ON m.id = f.midia_id ORDER BY f.posicao`,
    ],
    "read",
  );
  const porVeiculo = new Map<string, Foto[]>();
  for (const f of fotos.rows) {
    const lista = porVeiculo.get(String(f.veiculo_id)) ?? [];
    lista.push({ id: String(f.id), largura: Number(f.largura), altura: Number(f.altura) });
    porVeiculo.set(String(f.veiculo_id), lista);
  }
  return veiculos.rows.map((r) => paraVeiculo(r, porVeiculo.get(String(r.id)) ?? []));
});

/** O que o visitante pode ver: sem rascunhos e, se configurado, sem vendidos. Com os preços ocultos, o valor nem sai do servidor. */
export const listarPublicos = cache(async (): Promise<Veiculo[]> => {
  const [c, todos] = await Promise.all([getConfig(), listarTodos()]);
  return todos
    .filter((v) => v.status !== "rascunho" && (v.status !== "vendido" || c.aparencia.mostrarVendidos))
    .map((v) => (c.aparencia.mostrarPrecos ? v : { ...v, preco: null }));
});
