import { Campo, Formulario } from "@/components/admin/Formulario";
import { exigirAdmin } from "@/lib/sessao";
import { acaoSair, acaoSenha } from "../../acoes";
export const metadata = { title: "Conta" };
export default async function Conta() {
  const admin = await exigirAdmin();
  return <><header className="cabeca"><div><h1>Conta</h1><p>Você entrou como {admin.usuario}</p></div><form action={acaoSair}><button className="secundario">Sair</button></form></header>
    <Formulario className="formulario" acao={acaoSenha} botao="Trocar senha"><fieldset><legend>Trocar senha</legend><div className="campos"><input type="text" name="usuario" autoComplete="username" defaultValue={admin.usuario} hidden readOnly />
      <Campo nome="atual" rotulo="Senha atual" type="password" autoComplete="current-password" largo /><Campo nome="nova" rotulo="Nova senha" type="password" autoComplete="new-password" ajuda="Pelo menos 10 caracteres." /><Campo nome="repete" rotulo="Repita a nova senha" type="password" autoComplete="new-password" /></div></fieldset></Formulario></>;
}
