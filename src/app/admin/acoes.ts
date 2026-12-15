"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getConfig, listarTodos } from "@/lib/dados";
import { getDb } from "@/lib/db";
import { criaSlug, lerPreco, nomeVeiculo, normalizaInstagram, normalizaWhatsapp, soDigitos } from "@/lib/formato";
import { apagarPrivado, gravarPrivado, limparDocumentosSoltos } from "@/lib/privado";
import { entrar, exigirAdmin, sair, trocarSenha } from "@/lib/sessao";
import { esquemaConfig, esquemaGasto, esquemaPrivado, esquemaVeiculo, STATUS, type Config } from "@/lib/tipos";

export type Retorno = { ok?: string; erro?: string; campos?: Record<string, string> } | null;
const txt = (f: FormData, k: string) => String(f.get(k) ?? "");
const errosDe = (e: z.ZodError): Retorno => ({
  erro: "Confira os campos marcados.",
  campos: Object.fromEntries([...e.issues].reverse().map((i) => [String(i.path.at(i.path[0] === "opcionais" ? 0 : -1)), i.message])),
});

export async function acaoEntrar(_: Retorno, f: FormData): Promise<Retorno> {
  const erro = await entrar(txt(f, "usuario").trim().toLowerCase().slice(0, 80), txt(f, "senha").slice(0, 200));
  if (erro) return { erro };
  redirect("/admin");
}
export async function acaoSair() {
  await sair();
  redirect("/admin/entrar");
}
export async function acaoSenha(_: Retorno, f: FormData): Promise<Retorno> {
  const admin = await exigirAdmin();
  const nova = txt(f, "nova");
  if (nova.length < 10 || nova.length > 200) return { erro: "Confira os campos marcados.", campos: { nova: "Use pelo menos 10 caracteres." } };
  if (nova !== txt(f, "repete")) return { erro: "Confira os campos marcados.", campos: { repete: "As duas senhas precisam ser iguais." } };
  const erro = await trocarSenha(admin.id, txt(f, "atual").slice(0, 200), nova);
  return erro ? { erro, campos: { atual: erro } } : { ok: "Senha trocada. Os outros aparelhos foram desconectados." };
}

/** Apaga fotos que não pertencem a nada há mais de um dia. A folga protege formulários ainda abertos. */
async function limparFotosSoltas() {
  const c = await getConfig();
  await (await getDb()).execute({
    sql: "DELETE FROM midias WHERE criado_em < ? AND id <> ? AND id NOT IN (SELECT midia_id FROM veiculo_fotos)",
    args: [Date.now() - 86_400_000, c.aparencia.capa],
  });
}

/** Lê a parte do formulário que só o administrador vê. Linhas de gasto em branco são ignoradas. */
function lerPrivadoDoFormulario(f: FormData) {
  const campos: Record<string, string> = {};
  const geral = esquemaPrivado.safeParse({ custo: lerPreco(txt(f, "custo")), observacoes: txt(f, "observacoes") });
  if (!geral.success) for (const i of geral.error.issues) campos[String(i.path[0])] ??= i.message;
  const gastos = [];
  for (let n = 0; n < 200 && f.has(`gasto-${n}-descricao`); n++) {
    const [data, descricao, valor] = ["data", "descricao", "valor"].map((k) => txt(f, `gasto-${n}-${k}`).trim());
    if (!data && !descricao && !valor) continue;
    const r = esquemaGasto.safeParse({ data, descricao, valor: lerPreco(valor) });
    if (r.success) gastos.push(r.data);
    else for (const i of r.error.issues) campos[`gasto-${n}-${String(i.path[0])}`] ??= i.message;
  }
  return { campos, dados: geral.success ? { ...geral.data, gastos } : null };
}

export async function acaoSalvarVeiculo(id: string | null, _: Retorno, f: FormData): Promise<Retorno> {
  await exigirAdmin();
  const r = esquemaVeiculo.safeParse({
    marca: txt(f, "marca"), modelo: txt(f, "modelo"), versao: txt(f, "versao"), anoFabricacao: txt(f, "anoFabricacao"), anoModelo: txt(f, "anoModelo"),
    preco: lerPreco(txt(f, "preco")), km: Number(soDigitos(txt(f, "km")) || 0), cambio: txt(f, "cambio"), combustivel: txt(f, "combustivel"),
    carroceria: txt(f, "carroceria"), cor: txt(f, "cor"), portas: txt(f, "portas") ? Number(txt(f, "portas")) : null, finalPlaca: txt(f, "finalPlaca"),
    opcionais: [...new Set(txt(f, "opcionais").split("\n").map((s) => s.trim()).filter(Boolean))], descricao: txt(f, "descricao"),
    mensagem: txt(f, "mensagem"), status: txt(f, "status"), destaque: f.get("destaque") === "on",
  });
  const privado = lerPrivadoDoFormulario(f);
  if (!r.success || !privado.dados || Object.keys(privado.campos).length)
    return { erro: "Confira os campos marcados.", campos: { ...privado.campos, ...(r.success ? {} : errosDe(r.error)?.campos) } };
  if (f.has("enviandoDocumentos")) return { erro: "Espere o envio dos documentos terminar e salve de novo." };
  const documentos = [...new Set(txt(f, "documentos").split(",").filter(Boolean))].slice(0, 100);
  const v = r.data;
  const fotos = [...new Set(txt(f, "fotos").split(",").filter(Boolean))].slice(0, 30);
  const db = await getDb();
  const agora = Date.now();
  const vid = id ?? randomUUID();
  const valores = [v.marca, v.modelo, v.versao, v.anoFabricacao, v.anoModelo, v.preco, v.km, v.cambio, v.combustivel, v.carroceria, v.cor, v.portas, v.finalPlaca,
    JSON.stringify(v.opcionais), v.descricao, v.mensagem, v.status, v.destaque ? 1 : 0, agora];

  let gravar;
  if (id) {
    // O endereço da página não muda ao editar, para não quebrar links já compartilhados.
    gravar = { sql: `UPDATE veiculos SET marca=?, modelo=?, versao=?, ano_fabricacao=?, ano_modelo=?, preco=?, km=?, cambio=?, combustivel=?, carroceria=?, cor=?, portas=?,
      final_placa=?, opcionais=?, descricao=?, mensagem=?, status=?, destaque=?, atualizado_em=?, exemplo=0 WHERE id=?`, args: [...valores, id] };
  } else {
    const base = criaSlug(nomeVeiculo(v)) || "veiculo";
    const usado = await db.execute({ sql: "SELECT 1 FROM veiculos WHERE slug = ?", args: [base] });
    gravar = { sql: `INSERT INTO veiculos (marca, modelo, versao, ano_fabricacao, ano_modelo, preco, km, cambio, combustivel, carroceria, cor, portas, final_placa, opcionais, descricao,
      mensagem, status, destaque, atualizado_em, id, slug, criado_em) VALUES (${Array(22).fill("?").join(",")})`, args: [...valores, vid, usado.rows.length ? `${base}-${vid.slice(0, 6)}` : base, agora] };
  }
  await db.batch(
    [gravar, { sql: "DELETE FROM veiculo_fotos WHERE veiculo_id = ?", args: [vid] },
      ...fotos.map((m, i) => ({ sql: "INSERT INTO veiculo_fotos (veiculo_id, midia_id, posicao) SELECT ?, id, ? FROM midias WHERE id = ?", args: [vid, i, m] })),
      ...gravarPrivado(vid, privado.dados, documentos), ...limparDocumentosSoltos()],
    "write",
  );
  await limparFotosSoltas();
  revalidatePath("/", "layout");
  redirect(`/admin?salvo=${vid}`);
}

export async function acaoStatus(id: string, status: string) {
  await exigirAdmin();
  await (await getDb()).execute({ sql: "UPDATE veiculos SET status = ?, atualizado_em = ? WHERE id = ?", args: [z.enum(STATUS).parse(status), Date.now(), z.string().parse(id)] });
  revalidatePath("/", "layout");
}

async function apagar(onde: string, args: string[]) {
  await (await getDb()).batch(
    [
      ...apagarPrivado(onde, args),
      { sql: `DELETE FROM midias WHERE id IN (SELECT midia_id FROM veiculo_fotos WHERE veiculo_id IN (SELECT id FROM veiculos WHERE ${onde}))`, args },
      { sql: `DELETE FROM veiculo_fotos WHERE veiculo_id IN (SELECT id FROM veiculos WHERE ${onde})`, args },
      { sql: `DELETE FROM veiculos WHERE ${onde}`, args },
    ],
    "write",
  );
  revalidatePath("/", "layout");
}
export async function acaoExcluir(id: string) {
  await exigirAdmin();
  await apagar("id = ?", [z.string().parse(id)]);
  redirect("/admin");
}
export async function acaoExcluirExemplos() {
  await exigirAdmin();
  if ((await listarTodos()).some((v) => v.exemplo)) await apagar("exemplo = 1", []);
}

export async function acaoConfig(secao: keyof Config, _: Retorno, f: FormData): Promise<Retorno> {
  await exigirAdmin();
  if (!Object.hasOwn(esquemaConfig.shape, secao)) return { erro: "Seção desconhecida." };
  const atual = await getConfig();
  const liga = (k: string) => f.get(k) === "on";
  const novo: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(atual[secao])) novo[k] = typeof v === "boolean" ? liga(k) : txt(f, k).trim().replace(/\r\n/g, "\n");
  if (secao === "contato") {
    novo.whatsapp = normalizaWhatsapp(txt(f, "whatsapp"));
    novo.instagram = normalizaInstagram(txt(f, "instagram"));
  }
  if (secao === "privacidade") for (const k of ["googleAnalytics", "metaPixel"]) novo[k] = txt(f, k).trim().toUpperCase();
  const r = esquemaConfig.safeParse({ ...atual, [secao]: novo });
  if (!r.success) return errosDe(r.error);
  await (await getDb()).execute({
    sql: "INSERT INTO configuracoes (id, dados) VALUES (1, ?) ON CONFLICT (id) DO UPDATE SET dados = excluded.dados",
    args: [JSON.stringify(r.data)],
  });
  revalidatePath("/", "layout");
  return { ok: "Salvo. O site já está atualizado." };
}
