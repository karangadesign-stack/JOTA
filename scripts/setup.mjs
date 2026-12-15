// Prepara o ambiente local: cria a pasta de dados e o .env.local com uma senha aleatória.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

mkdirSync("dados", { recursive: true });
if (!existsSync(".env.local")) {
  const senha = randomBytes(9).toString("base64url");
  writeFileSync(".env.local", readFileSync(".env.example", "utf8").replace("ADMIN_SENHA=", `ADMIN_SENHA=${senha}`), { mode: 0o600 });
  console.log("Criei o arquivo .env.local. O usuário e a senha do painel estão nele.");
}
