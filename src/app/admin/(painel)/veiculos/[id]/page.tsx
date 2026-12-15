import Link from "next/link";
import { notFound } from "next/navigation";
import { FormVeiculo } from "@/components/admin/FormVeiculo";
import { Icone } from "@/components/Icone";
import { getConfig, listarTodos } from "@/lib/dados";
import { lerPrivado } from "@/lib/privado";
import { exigirAdmin } from "@/lib/sessao";
export const metadata = { title: "Editar veículo" };
export default async function Editar({ params }: { params: Promise<{ id: string }> }) {
  await exigirAdmin();
  const { id } = await params;
  const [c, todos] = await Promise.all([getConfig(), listarTodos()]);
  const v = id === "novo" ? undefined : (todos.find((x) => x.id === id) ?? notFound());
  const privado = v && (await lerPrivado(v.id));
  return <><Link className="voltar" href="/admin"><Icone nome="voltar" tamanho={18} />Veículos</Link><header className="cabeca"><h1>{v ? `${v.marca} ${v.modelo}` : "Novo veículo"}</h1></header><FormVeiculo v={v} privado={privado} modeloMensagem={c.whatsapp.veiculo} /></>;
}
