import Link from "next/link";
import { notFound } from "next/navigation";
import { Area, Campo, Chave, Escolha, Formulario } from "@/components/admin/Formulario";
import { Fotos } from "@/components/admin/Fotos";
import { Mensagens } from "@/components/admin/Mensagens";
import { getConfig, listarTodos, SITE } from "@/lib/dados";
import { getDb } from "@/lib/db";
import { telefoneLegivel } from "@/lib/formato";
import { exigirAdmin } from "@/lib/sessao";
import type { Config } from "@/lib/tipos";
import { acaoConfig } from "../../../acoes";

export const metadata = { title: "Ajustes" };
const ABAS: [keyof Config, string][] = [["contato", "Contato"], ["whatsapp", "Mensagens"], ["aparencia", "Aparência"], ["privacidade", "Privacidade"]];

export default async function Ajustes({ params }: { params: Promise<{ secao: string }> }) {
  await exigirAdmin();
  const secao = (await params).secao as keyof Config;
  if (!ABAS.some(([k]) => k === secao)) notFound();
  const [c, todos] = await Promise.all([getConfig(), listarTodos()]);
  const { contato: t, aparencia: a, privacidade: p } = c;
  let capa: { id: string; largura: number; altura: number }[] = [];
  if (a.capa) capa = (await (await getDb()).execute({ sql: "SELECT id, largura, altura FROM midias WHERE id = ?", args: [a.capa] })).rows.map((r) => ({ id: String(r.id), largura: Number(r.largura), altura: Number(r.altura) }));
  const e = todos[0] ?? { marca: "Jeep", modelo: "Compass", versao: "Longitude", anoFabricacao: 2021, anoModelo: 2022, preco: 13490000, slug: "jeep-compass" };
  return (
    <>
      <header className="cabeca"><h1>Ajustes</h1></header>
      <nav className="abas" aria-label="Ajustes">{ABAS.map(([k, n]) => <Link key={k} href={`/admin/ajustes/${k}`} aria-current={k === secao ? "page" : undefined}>{n}</Link>)}</nav>
      <Formulario key={secao} className="formulario" acao={acaoConfig.bind(null, secao)} botao="Salvar">
        {secao === "contato" && <fieldset><legend>Canais da loja</legend><div className="campos">
          <Campo nome="whatsapp" rotulo="WhatsApp" type="tel" defaultValue={telefoneLegivel(t.whatsapp)} ajuda="Com DDD. Todos os botões do site usam este número." />
          <Campo nome="instagram" rotulo="Instagram" defaultValue={t.instagram ? `@${t.instagram}` : ""} autoCapitalize="none" ajuda="Vazio esconde o botão." />
          <Campo nome="email" rotulo="E-mail" type="email" defaultValue={t.email} /><Campo nome="endereco" rotulo="Endereço" defaultValue={t.endereco} largo />
          <Campo nome="mapa" rotulo="Link do Google Maps" type="url" placeholder="https://" defaultValue={t.mapa} largo />
          <Area nome="horario" rotulo="Horário de atendimento" defaultValue={t.horario} placeholder={"Segunda a sexta, 8h às 18h\nSábado, 8h às 12h"} ajuda="Campos vazios não aparecem no site." />
        </div></fieldset>}
        {secao === "whatsapp" && <><Mensagens config={c} site={SITE} exemplo={{ marca: e.marca, modelo: e.modelo, versao: e.versao, anoFabricacao: e.anoFabricacao, anoModelo: e.anoModelo, preco: e.preco, slug: e.slug }} />
          <fieldset><legend>Botão flutuante</legend><Chave nome="botaoFlutuante" rotulo="Mostrar o botão de WhatsApp no canto da tela" ligado={c.whatsapp.botaoFlutuante} /></fieldset></>}
        {secao === "aparencia" && <>
          <fieldset><legend>Tela de boas-vindas</legend><div className="campos">
            <Campo nome="boasVindas" rotulo="Saudação" defaultValue={a.boasVindas} largo /><Campo nome="tituloForte" rotulo="Título, parte forte" defaultValue={a.tituloForte} maxLength={40} /><Campo nome="tituloLeve" rotulo="Título, parte leve" defaultValue={a.tituloLeve} maxLength={40} />
            <Area nome="subtitulo" rotulo="Texto de apoio" defaultValue={a.subtitulo} rows={2} maxLength={200} /><Campo nome="botaoCatalogo" rotulo="Botão do catálogo" defaultValue={a.botaoCatalogo} maxLength={30} />
            <Campo nome="aviso" rotulo="Faixa de aviso no topo" defaultValue={a.aviso} maxLength={120} ajuda="Aparece em todas as páginas. Vazio esconde." /></div></fieldset>
          <fieldset><legend>Foto de fundo da capa</legend><p className="ajuda">Fica atrás do slide de veículos disponíveis. Sem foto, o fundo mostra o símbolo da marca.</p><Fotos nome="capa" iniciais={capa} max={1} /></fieldset>
          <fieldset><legend>Cores e catálogo</legend><div className="campos">
            <Escolha nome="tema" rotulo="Fundo do site" opcoes={[["claro", "Claro"], ["escuro", "Escuro"]]} defaultValue={a.tema} />
            <Campo nome="corDestaque" rotulo="Cor de destaque" type="color" defaultValue={a.corDestaque} ajuda="A cor oficial da marca é #00E0CF." />
            <Escolha nome="colunasCelular" rotulo="Catálogo no celular" opcoes={[["1", "1 carro por linha"], ["2", "2 carros por linha"]]} defaultValue={a.colunasCelular} /></div>
            <Chave nome="mostrarPrecos" rotulo="Mostrar preços" ajuda="Desligado, o preço some do site e das mensagens." ligado={a.mostrarPrecos} /><Chave nome="mostrarVendidos" rotulo="Manter veículos vendidos no catálogo" ligado={a.mostrarVendidos} /></fieldset>
          <fieldset><legend>Seções da página inicial</legend><Chave nome="mostrarDestaques" rotulo="Destaques" ligado={a.mostrarDestaques} /><Chave nome="mostrarComoFunciona" rotulo="Como funciona" ligado={a.mostrarComoFunciona} /><Chave nome="mostrarContato" rotulo="Contato" ligado={a.mostrarContato} /></fieldset>
          <fieldset><legend>Google e compartilhamento</legend><div className="campos"><Campo nome="tituloBusca" rotulo="Título" defaultValue={a.tituloBusca} maxLength={70} largo /><Area nome="descricaoBusca" rotulo="Descrição" defaultValue={a.descricaoBusca} rows={2} maxLength={170} /></div></fieldset></>}
        {secao === "privacidade" && <>
          <fieldset><legend>Dados da empresa</legend><p className="ajuda">Aparecem na política de privacidade e no rodapé.</p><div className="campos"><Campo nome="razaoSocial" rotulo="Razão social" defaultValue={p.razaoSocial} /><Campo nome="cnpj" rotulo="CNPJ" defaultValue={p.cnpj} inputMode="numeric" /></div></fieldset>
          <fieldset><legend>Pedidos sobre dados (LGPD)</legend><div className="campos"><Campo nome="encarregado" rotulo="Encarregado pelos dados" defaultValue={p.encarregado} /><Campo nome="emailEncarregado" rotulo="E-mail para pedidos" type="email" defaultValue={p.emailEncarregado} ajuda="Vazio usa o e-mail de contato." />
            <Campo nome="atualizadaEm" rotulo="Data da política" type="date" defaultValue={p.atualizadaEm} /><Area nome="textoAdicional" rotulo="Texto adicional" defaultValue={p.textoAdicional} rows={5} ajuda="Entra no fim da política." /></div></fieldset>
          <fieldset><legend>Medição de visitas</legend><p className="ajuda">Com um código preenchido, o site passa a pedir permissão de cookies e só mede quem aceitar.</p><div className="campos"><Campo nome="googleAnalytics" rotulo="Google Analytics" placeholder="G-XXXXXXXXXX" defaultValue={p.googleAnalytics} /><Campo nome="metaPixel" rotulo="Meta Pixel" inputMode="numeric" defaultValue={p.metaPixel} /></div></fieldset></>}
      </Formulario>
    </>
  );
}
