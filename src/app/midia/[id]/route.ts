import { getDb } from "@/lib/db";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const coluna = new URL(req.url).searchParams.get("t") === "p" ? "pequena" : "grande";
  const db = await getDb();
  const r = await db.execute({ sql: `SELECT ${coluna} AS dados FROM midias WHERE id = ?`, args: [id] });
  if (!r.rows.length) return new Response("Imagem não encontrada", { status: 404 });
  // O id muda a cada envio, então a imagem pode ficar em cache para sempre.
  return new Response(r.rows[0].dados as ArrayBuffer, { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" } });
}
