import { redirect } from "next/navigation";
import { Campo, Formulario } from "@/components/admin/Formulario";
import { getDb } from "@/lib/db";
import { getAdmin } from "@/lib/sessao";
import { acaoEntrar } from "../acoes";
export const metadata = { title: "Entrar" };
export default async function Entrar() {
  if (await getAdmin()) redirect("/admin");
  const temAdmin = (await (await getDb()).execute("SELECT 1 FROM administradores LIMIT 1")).rows.length > 0;
  return (
    <main className="entrar">
      <div><img src="/brand/logo-escuro.svg" alt="Jota Auto" width={236} height={72} /></div>
      <section><h1>Painel da loja</h1>
        {temAdmin ? <Formulario acao={acaoEntrar} botao="Entrar" enviando="Entrando…"><Campo nome="usuario" rotulo="Usuário" autoComplete="username" autoCapitalize="none" spellCheck={false} /><Campo nome="senha" rotulo="Senha" type="password" autoComplete="current-password" /></Formulario>
          : <p>Nenhum administrador foi criado. Preencha ADMIN_USUARIO e ADMIN_SENHA nas variáveis de ambiente e reinicie o site.</p>}
      </section>
    </main>
  );
}
