import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb } from "./db";
import { confereSenha, hashSenha } from "./senha";

const COOKIE = "jota_sessao";
const DURACAO = 1000 * 60 * 60 * 24 * 14;
const JANELA = 1000 * 60 * 15;
const resumo = (t: string) => createHash("sha256").update(t).digest("hex");

export const getAdmin = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const r = await db.execute({
    sql: "SELECT a.id, a.usuario FROM sessoes s JOIN administradores a ON a.id = s.admin_id WHERE s.token = ? AND s.expira_em > ?",
    args: [resumo(token), Date.now()],
  });
  return r.rows.length ? { id: String(r.rows[0].id), usuario: String(r.rows[0].usuario) } : null;
});

/** Toda página e toda ação do painel começa por aqui. */
export async function exigirAdmin() {
  return (await getAdmin()) ?? redirect("/admin/entrar");
}

/** Protege as rotas de envio de arquivos: só o próprio site e só com o painel aberto. */
export async function barrarEnvio(req: Request): Promise<Response | null> {
  const origem = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origem || !URL.canParse(origem) || new URL(origem).host !== host) return Response.json({ erro: "Origem não permitida." }, { status: 403 });
  if (!(await getAdmin())) return Response.json({ erro: "Sua sessão terminou. Entre de novo." }, { status: 401 });
  return null;
}

async function abrirSessao(adminId: string) {
  const token = randomBytes(32).toString("base64url");
  const db = await getDb();
  await db.batch(
    [
      { sql: "DELETE FROM sessoes WHERE expira_em < ?", args: [Date.now()] },
      { sql: "INSERT INTO sessoes (token, admin_id, expira_em) VALUES (?, ?, ?)", args: [resumo(token), adminId, Date.now() + DURACAO] },
    ],
    "write",
  );
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: DURACAO / 1000,
    secure: (process.env.SITE_URL ?? "").startsWith("https://"),
  });
}

// Comparação feita mesmo quando o usuário não existe, para o tempo de resposta não denunciar quais usuários existem.
const hashFalso = hashSenha(randomBytes(12).toString("hex"));

export async function entrar(usuario: string, senha: string): Promise<string | null> {
  const db = await getDb();
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const chaves = [`ip:${ip}`, `usuario:${usuario}`];
  const desde = Date.now() - JANELA;
  const [porIp, porUsuario] = await db.batch(chaves.map((c) => ({ sql: "SELECT COUNT(*) n FROM tentativas WHERE chave = ? AND em > ?", args: [c, desde] })), "read");
  if (Number(porIp.rows[0].n) >= 8 || Number(porUsuario.rows[0].n) >= 20) return "Muitas tentativas. Espere 15 minutos e tente de novo.";

  const r = await db.execute({ sql: "SELECT id, senha FROM administradores WHERE usuario = ?", args: [usuario] });
  const certa = await confereSenha(senha, r.rows.length ? String(r.rows[0].senha) : await hashFalso);
  if (!r.rows.length || !certa) {
    await db.batch(
      [{ sql: "DELETE FROM tentativas WHERE em < ?", args: [desde] }, ...chaves.map((c) => ({ sql: "INSERT INTO tentativas (chave, em) VALUES (?, ?)", args: [c, Date.now()] }))],
      "write",
    );
    return "Usuário ou senha incorretos.";
  }
  await db.execute({ sql: "DELETE FROM tentativas WHERE chave IN (?, ?)", args: chaves });
  await abrirSessao(String(r.rows[0].id));
  return null;
}

export async function sair() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await (await getDb()).execute({ sql: "DELETE FROM sessoes WHERE token = ?", args: [resumo(token)] });
  jar.delete(COOKIE);
}

/** Troca a senha e derruba as outras sessões abertas. */
export async function trocarSenha(adminId: string, atual: string, nova: string): Promise<string | null> {
  const db = await getDb();
  const r = await db.execute({ sql: "SELECT senha FROM administradores WHERE id = ?", args: [adminId] });
  if (!r.rows.length || !(await confereSenha(atual, String(r.rows[0].senha)))) return "A senha atual não confere.";
  await db.batch(
    [
      { sql: "UPDATE administradores SET senha = ? WHERE id = ?", args: [await hashSenha(nova), adminId] },
      { sql: "DELETE FROM sessoes WHERE admin_id = ?", args: [adminId] },
    ],
    "write",
  );
  await abrirSessao(adminId);
  return null;
}
