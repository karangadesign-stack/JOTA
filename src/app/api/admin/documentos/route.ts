import { randomUUID } from "node:crypto";
import { getDb } from "@/lib/db";
import { barrarEnvio } from "@/lib/sessao";
import { DOCUMENTO_MAX, DOCUMENTO_PARTE } from "@/lib/tipos";

const erro = (mensagem: string, status: number) => Response.json({ erro: mensagem }, { status });

/** O tipo vem do conteúdo, não do nome: o que for aberto no navegador é sempre PDF ou imagem. */
function tipoDe(b: Buffer) {
  if (b.subarray(0, 5).toString("latin1") === "%PDF-") return "application/pdf";
  if (b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image/jpeg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return "image/webp";
  return null;
}

/** Recebe o documento em partes, porque a Vercel recusa envios acima de 4,5 MB. */
export async function POST(req: Request) {
  const barrado = await barrarEnvio(req);
  if (barrado) return barrado;
  if (Number(req.headers.get("content-length") ?? 0) > DOCUMENTO_PARTE + 20_000) return erro("O envio é grande demais.", 413);
  const f = await req.formData().catch(() => null);
  const arquivo = f?.get("dados");
  if (!f || !(arquivo instanceof Blob)) return erro("O envio chegou incompleto. Tente de novo.", 400);
  const dados = Buffer.from(await arquivo.arrayBuffer());
  const db = await getDb();
  let id = String(f.get("id") ?? "");

  if (!id) {
    const tamanho = Number(f.get("tamanho"));
    if (!Number.isInteger(tamanho) || tamanho < 1) return erro("O arquivo está vazio.", 422);
    if (tamanho > DOCUMENTO_MAX) return erro("O documento passa de 20 MB.", 413);
    if (dados.length !== Math.min(DOCUMENTO_PARTE, tamanho)) return erro("O envio chegou incompleto. Tente de novo.", 400);
    const tipo = tipoDe(dados);
    if (!tipo) return erro("Envie um documento em PDF, JPG, PNG ou WebP.", 422);
    id = randomUUID();
    const nome = String(f.get("nome") ?? "").replace(/[\u0000-\u001f\u007f/\\]/g, " ").trim().slice(0, 150) || "Documento";
    await db.batch(
      [
        { sql: "INSERT INTO documentos (id, nome, tipo, tamanho, partes, criado_em) VALUES (?,?,?,?,?,?)", args: [id, nome, tipo, tamanho, Math.ceil(tamanho / DOCUMENTO_PARTE), Date.now()] },
        { sql: "INSERT INTO documento_partes (documento_id, parte, dados) VALUES (?, 0, ?)", args: [id, new Uint8Array(dados)] },
      ],
      "write",
    );
    return Response.json({ id, nome, tamanho });
  }

  const r = await db.execute({ sql: "SELECT nome, tamanho, (SELECT COUNT(*) FROM documento_partes WHERE documento_id = d.id) feitas FROM documentos d WHERE id = ? AND veiculo_id IS NULL", args: [id] });
  if (!r.rows.length) return erro("O envio foi interrompido. Tente de novo.", 404);
  const tamanho = Number(r.rows[0].tamanho);
  const parte = Number(r.rows[0].feitas);
  if (Number(f.get("parte")) !== parte || dados.length < 1 || dados.length !== Math.min(DOCUMENTO_PARTE, tamanho - parte * DOCUMENTO_PARTE)) return erro("O envio chegou incompleto. Tente de novo.", 400);
  await db.execute({ sql: "INSERT INTO documento_partes (documento_id, parte, dados) VALUES (?,?,?)", args: [id, parte, new Uint8Array(dados)] });
  return Response.json({ id, nome: String(r.rows[0].nome), tamanho });
}
