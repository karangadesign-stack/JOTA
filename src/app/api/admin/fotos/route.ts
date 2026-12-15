import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { getDb } from "@/lib/db";
import { getAdmin } from "@/lib/sessao";

const LIMITE = 15 * 1024 * 1024;
const erro = (mensagem: string, status: number) => Response.json({ erro: mensagem }, { status });

export async function POST(req: Request) {
  const origem = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origem || new URL(origem).host !== host) return erro("Origem não permitida.", 403);
  if (!(await getAdmin())) return erro("Sua sessão terminou. Entre de novo.", 401);
  if (Number(req.headers.get("content-length") ?? 0) > LIMITE) return erro("A foto passa de 15 MB.", 413);
  const dados = Buffer.from(await req.arrayBuffer());
  if (dados.length > LIMITE) return erro("A foto passa de 15 MB.", 413);

  try {
    // Regravar a imagem também remove os metadados, inclusive a localização GPS que o celular inclui.
    const base = sharp(dados, { limitInputPixels: 80_000_000 }).rotate();
    const [grande, pequena] = await Promise.all([
      base.clone().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true }),
      base.clone().resize({ width: 720, height: 720, fit: "inside", withoutEnlargement: true }).webp({ quality: 74 }).toBuffer(),
    ]);
    const foto = { id: randomUUID(), largura: grande.info.width, altura: grande.info.height };
    await (await getDb()).execute({
      sql: "INSERT INTO midias (id, grande, pequena, largura, altura, criado_em) VALUES (?,?,?,?,?,?)",
      args: [foto.id, new Uint8Array(grande.data), new Uint8Array(pequena), foto.largura, foto.altura, Date.now()],
    });
    return Response.json(foto);
  } catch (e) {
    console.error("Falha ao processar foto", e);
    return erro("Não consegui ler esse arquivo. Envie uma foto em JPG, PNG ou WebP.", 422);
  }
}
