import "server-only";
import type { InStatement } from "@libsql/client";
import { getDb } from "./db";
import { exigirAdmin } from "./sessao";
import type { DadosPrivados } from "./tipos";

// Custos, documentos e observações ficam em tabelas próprias, fora do tipo Veiculo:
// assim nenhuma página pública consegue carregá-los por engano.

/** Documento com todas as partes recebidas. */
const COMPLETO = "partes = (SELECT COUNT(*) FROM documento_partes p WHERE p.documento_id = documentos.id)";

export async function lerPrivado(veiculoId: string): Promise<DadosPrivados> {
  await exigirAdmin();
  const [geral, gastos, documentos] = await (await getDb()).batch(
    [
      { sql: "SELECT custo, observacoes FROM veiculo_privado WHERE veiculo_id = ?", args: [veiculoId] },
      { sql: "SELECT data, descricao, valor FROM veiculo_gastos WHERE veiculo_id = ? ORDER BY posicao", args: [veiculoId] },
      { sql: "SELECT id, nome, tamanho FROM documentos WHERE veiculo_id = ? ORDER BY criado_em", args: [veiculoId] },
    ],
    "read",
  );
  const g = geral.rows[0];
  return {
    custo: g?.custo == null ? null : Number(g.custo), observacoes: String(g?.observacoes ?? ""),
    gastos: gastos.rows.map((r) => ({ data: String(r.data), descricao: String(r.descricao), valor: Number(r.valor) })),
    documentos: documentos.rows.map((r) => ({ id: String(r.id), nome: String(r.nome), tamanho: Number(r.tamanho) })),
  };
}

export function gravarPrivado(veiculoId: string, d: Omit<DadosPrivados, "documentos">, documentos: string[]): InStatement[] {
  const marcas = documentos.map(() => "?").join(",");
  const saiu = `veiculo_id = ? AND id NOT IN (${marcas})`;
  return [
    { sql: `INSERT INTO veiculo_privado (veiculo_id, custo, observacoes) VALUES (?,?,?)
        ON CONFLICT (veiculo_id) DO UPDATE SET custo = excluded.custo, observacoes = excluded.observacoes`, args: [veiculoId, d.custo, d.observacoes] },
    { sql: "DELETE FROM veiculo_gastos WHERE veiculo_id = ?", args: [veiculoId] },
    ...d.gastos.map((g, i) => ({ sql: "INSERT INTO veiculo_gastos (veiculo_id, posicao, data, descricao, valor) VALUES (?,?,?,?,?)", args: [veiculoId, i, g.data, g.descricao, g.valor] })),
    { sql: `DELETE FROM documento_partes WHERE documento_id IN (SELECT id FROM documentos WHERE ${saiu})`, args: [veiculoId, ...documentos] },
    { sql: `DELETE FROM documentos WHERE ${saiu}`, args: [veiculoId, ...documentos] },
    ...(documentos.length ? [{ sql: `UPDATE documentos SET veiculo_id = ? WHERE veiculo_id IS NULL AND id IN (${marcas}) AND ${COMPLETO}`, args: [veiculoId, ...documentos] }] : []),
  ];
}

/** Apaga tudo o que é privado dos veículos escolhidos. Precisa rodar antes de apagar os próprios veículos. */
export function apagarPrivado(onde: string, args: string[]): InStatement[] {
  const ids = `(SELECT id FROM veiculos WHERE ${onde})`;
  return [
    { sql: `DELETE FROM documento_partes WHERE documento_id IN (SELECT id FROM documentos WHERE veiculo_id IN ${ids})`, args },
    ...["documentos", "veiculo_gastos", "veiculo_privado"].map((t) => ({ sql: `DELETE FROM ${t} WHERE veiculo_id IN ${ids}`, args })),
  ];
}

/** Documentos enviados em formulários que nunca foram salvos. */
export function limparDocumentosSoltos(): InStatement[] {
  const args = [Date.now() - 86_400_000];
  return [
    { sql: "DELETE FROM documento_partes WHERE documento_id IN (SELECT id FROM documentos WHERE veiculo_id IS NULL AND criado_em < ?)", args },
    { sql: "DELETE FROM documentos WHERE veiculo_id IS NULL AND criado_em < ?", args },
  ];
}

export async function acharDocumento(id: string) {
  const r = await (await getDb()).execute({ sql: `SELECT nome, tipo, tamanho, partes FROM documentos WHERE id = ? AND ${COMPLETO}`, args: [id] });
  const d = r.rows[0];
  return d ? { nome: String(d.nome), tipo: String(d.tipo), tamanho: Number(d.tamanho), partes: Number(d.partes) } : null;
}
