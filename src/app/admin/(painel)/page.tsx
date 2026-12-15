import Link from "next/link";
import { Foto } from "@/components/Foto";
import { Icone } from "@/components/Icone";
import { Confirmar } from "@/components/admin/Confirmar";
import { MudarStatus } from "@/components/admin/MudarStatus";
import { listarTodos } from "@/lib/dados";
import { anos, km, preco } from "@/lib/formato";
import { exigirAdmin } from "@/lib/sessao";
import { acaoExcluirExemplos } from "../acoes";
export const metadata = { title: "Veículos" };
export default async function Veiculos({ searchParams }: { searchParams: Promise<{ salvo?: string }> }) {
  await exigirAdmin();
  const [veiculos, { salvo }] = await Promise.all([listarTodos(), searchParams]);
  const novo = veiculos.find((v) => v.id === salvo);
  const exemplos = veiculos.filter((v) => v.exemplo).length;
  const noSite = veiculos.filter((v) => v.status === "disponivel" || v.status === "reservado").length;
  return (
    <>
      <header className="cabeca"><div><h1>Veículos</h1><p>{noSite} à venda no site, {veiculos.length} no total</p></div><Link className="principal" href="/admin/veiculos/novo"><Icone nome="mais" />Novo veículo</Link></header>
      {novo && <p className="aviso-ok" role="status">{novo.marca} {novo.modelo} salvo. {novo.status !== "rascunho" && <a href={`/veiculo/${novo.slug}`} target="_blank">Ver no site</a>}</p>}
      {exemplos > 0 && <div className="aviso-exemplo"><p><strong>{exemplos === 1 ? "1 veículo é um exemplo" : `${exemplos} veículos são exemplos`}.</strong> Edite um deles para virar um anúncio real ou apague todos antes de divulgar o site.</p><Confirmar acao={acaoExcluirExemplos} rotulo="Apagar exemplos" confirma="Apagar todos os exemplos" /></div>}
      {veiculos.length ? (
        <ul className="lista">{veiculos.map((v) => (
          <li key={v.id}>
            <div className="mini"><Foto foto={v.fotos[0]} tipo={v.carroceria} alt="" sizes="140px" /></div>
            <div className="lista-texto"><Link href={`/admin/veiculos/${v.id}`}><strong>{v.marca} {v.modelo}</strong> {v.versao}</Link>
              <p>{preco(v.preco)}, {anos(v)}, {km(v.km)}</p><p className="marcas">{v.destaque && <span>Destaque</span>}{v.exemplo && <span>Exemplo</span>}{!v.fotos.length && <span>Sem foto</span>}</p></div>
            <MudarStatus id={v.id} status={v.status} nome={`${v.marca} ${v.modelo}`} />
          </li>))}</ul>
      ) : <div className="vazio-admin"><h2>Nenhum veículo cadastrado</h2><p>Cadastre o primeiro para ele aparecer no catálogo.</p><Link className="principal" href="/admin/veiculos/novo">Cadastrar veículo</Link></div>}
    </>
  );
}
