import { getDb } from "@/lib/db";
import { acharDocumento } from "@/lib/privado";
import { getAdmin } from "@/lib/sessao";

const PRIVADO = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return new Response("Entre no painel para abrir este documento.", { status: 401, headers: PRIVADO });
  const { id } = await params;
  const d = await acharDocumento(id);
  if (!d) return new Response("Documento não encontrado.", { status: 404, headers: PRIVADO });
  const db = await getDb();
  let parte = 0;
  const corpo = new ReadableStream<Uint8Array>({
    async pull(saida) {
      const r = await db.execute({ sql: "SELECT dados FROM documento_partes WHERE documento_id = ? AND parte = ?", args: [id, parte] });
      if (!r.rows.length) return saida.error(new Error("Parte do documento não encontrada"));
      saida.enqueue(new Uint8Array(r.rows[0].dados as ArrayBuffer));
      if (++parte === d.partes) saida.close();
    },
  });
  const nome = encodeURIComponent(d.nome).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`);
  return new Response(corpo, { headers: { ...PRIVADO, "Content-Type": d.tipo, "Content-Length": String(d.tamanho), "Content-Disposition": `inline; filename*=UTF-8''${nome}` } });
}
