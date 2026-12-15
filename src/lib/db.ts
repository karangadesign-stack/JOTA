import "server-only";
import { createClient, type Client } from "@libsql/client";
import { mkdirSync } from "node:fs";
import { hashSenha } from "./senha";
import { EXEMPLOS } from "./exemplos";

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS configuracoes (id INTEGER PRIMARY KEY CHECK (id = 1), dados TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS marcadores (chave TEXT PRIMARY KEY)`,
  `CREATE TABLE IF NOT EXISTS veiculos (
    id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, marca TEXT NOT NULL, modelo TEXT NOT NULL, versao TEXT NOT NULL DEFAULT '',
    ano_fabricacao INTEGER NOT NULL, ano_modelo INTEGER NOT NULL, preco INTEGER, km INTEGER NOT NULL DEFAULT 0,
    cambio TEXT NOT NULL, combustivel TEXT NOT NULL, carroceria TEXT NOT NULL, cor TEXT NOT NULL DEFAULT '', portas INTEGER,
    final_placa TEXT NOT NULL DEFAULT '', opcionais TEXT NOT NULL DEFAULT '[]', descricao TEXT NOT NULL DEFAULT '',
    mensagem TEXT NOT NULL DEFAULT '', status TEXT NOT NULL, destaque INTEGER NOT NULL DEFAULT 0, exemplo INTEGER NOT NULL DEFAULT 0,
    criado_em INTEGER NOT NULL, atualizado_em INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS midias (
    id TEXT PRIMARY KEY, grande BLOB NOT NULL, pequena BLOB NOT NULL, largura INTEGER NOT NULL, altura INTEGER NOT NULL, criado_em INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS veiculo_fotos (
    veiculo_id TEXT NOT NULL, midia_id TEXT NOT NULL, posicao INTEGER NOT NULL, PRIMARY KEY (veiculo_id, midia_id))`,
  // Dados que só o administrador vê. Lidos apenas por lib/privado.ts.
  `CREATE TABLE IF NOT EXISTS veiculo_privado (veiculo_id TEXT PRIMARY KEY, custo INTEGER, observacoes TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS veiculo_gastos (
    veiculo_id TEXT NOT NULL, posicao INTEGER NOT NULL, data TEXT NOT NULL DEFAULT '', descricao TEXT NOT NULL, valor INTEGER NOT NULL, PRIMARY KEY (veiculo_id, posicao))`,
  `CREATE TABLE IF NOT EXISTS documentos (
    id TEXT PRIMARY KEY, veiculo_id TEXT, nome TEXT NOT NULL, tipo TEXT NOT NULL, tamanho INTEGER NOT NULL, partes INTEGER NOT NULL, criado_em INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS documento_partes (documento_id TEXT NOT NULL, parte INTEGER NOT NULL, dados BLOB NOT NULL, PRIMARY KEY (documento_id, parte))`,
  `CREATE TABLE IF NOT EXISTS administradores (id TEXT PRIMARY KEY, usuario TEXT NOT NULL UNIQUE, senha TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessoes (token TEXT PRIMARY KEY, admin_id TEXT NOT NULL, expira_em INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS tentativas (chave TEXT NOT NULL, em INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS tentativas_chave ON tentativas (chave, em)`,
];

async function preparar(): Promise<Client> {
  // TURSO_* são os nomes que a integração do Turso cria sozinha na Vercel.
  const url = process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL;
  const authToken = process.env.DATABASE_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN || undefined;
  // A Vercel só deixa gravar em /tmp, que é apagado a qualquer momento: sem banco, o site abre só com os exemplos.
  const temporario = !url && !!process.env.VERCEL;
  if (!url && !temporario) mkdirSync("dados", { recursive: true });
  const db = createClient({ url: url || (temporario ? "file:/tmp/jota-auto.db" : "file:dados/jota-auto.db"), authToken });
  await db.batch(SCHEMA, "write");

  const admins = await db.execute("SELECT 1 FROM administradores LIMIT 1");
  const usuario = process.env.ADMIN_USUARIO?.trim().toLowerCase();
  const senha = process.env.ADMIN_SENHA;
  // Sem banco permanente o painel fica fechado, para ninguém cadastrar algo que vai sumir.
  if (!temporario && !admins.rows.length && usuario && senha) {
    await db.execute({
      sql: "INSERT OR IGNORE INTO administradores (id, usuario, senha) VALUES (?, ?, ?)",
      args: ["principal", usuario, await hashSenha(senha)],
    });
  }

  // Os exemplos entram uma única vez. Se forem apagados no painel, não voltam.
  const jaSemeado = await db.execute("SELECT 1 FROM marcadores WHERE chave = 'exemplos'");
  if (!jaSemeado.rows.length) {
    const agora = Date.now();
    await db.batch(
      [
        "INSERT OR IGNORE INTO marcadores (chave) VALUES ('exemplos')",
        ...EXEMPLOS.map((v, i) => ({
          sql: `INSERT OR IGNORE INTO veiculos (id, slug, marca, modelo, versao, ano_fabricacao, ano_modelo, preco, km, cambio, combustivel,
                carroceria, cor, portas, final_placa, opcionais, descricao, status, destaque, exemplo, criado_em, atualizado_em)
                VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,?,?)`,
          args: [
            `exemplo-${i + 1}`, v.slug, v.marca, v.modelo, v.versao, v.anoFabricacao, v.anoModelo, v.preco, v.km, v.cambio, v.combustivel,
            v.carroceria, v.cor, v.portas, v.finalPlaca, JSON.stringify(v.opcionais), v.descricao, v.status, v.destaque ? 1 : 0, agora - i, agora,
          ],
        })),
      ],
      "write",
    );
  }
  return db;
}

// Guardado em globalThis para o recarregamento do modo dev não abrir várias conexões.
const g = globalThis as unknown as { jotaDb?: Promise<Client> };
export function getDb(): Promise<Client> {
  g.jotaDb ??= preparar().catch((e) => {
    g.jotaDb = undefined;
    throw e;
  });
  return g.jotaDb;
}
