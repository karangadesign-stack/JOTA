"use client";
import Link from "next/link";
import { useState } from "react";
import { acaoExcluir, acaoSalvarVeiculo } from "@/app/admin/acoes";
import { CAMBIOS, CARROCERIAS, COMBUSTIVEIS, NOME_STATUS, STATUS, type DadosPrivados, type Veiculo } from "@/lib/tipos";
import { valorCampo } from "@/lib/formato";
import { Confirmar } from "./Confirmar";
import { Area, Campo, Chave, Escolha, Formulario } from "./Formulario";
import { Fotos } from "./Fotos";
import { Privado } from "./Privado";

const COMUNS = ["Ar-condicionado", "Direção elétrica", "Vidros elétricos", "Central multimídia", "Câmera de ré", "Sensor de ré", "Bancos de couro", "Chave presencial", "Piloto automático", "Teto solar", "Rodas de liga leve", "Tração 4x4"];
const MARCAS = ["BMW", "BYD", "Chevrolet", "Citroën", "Fiat", "Ford", "GWM", "Honda", "Hyundai", "Jeep", "Kia", "Mercedes-Benz", "Mitsubishi", "Nissan", "Peugeot", "RAM", "Renault", "Toyota", "Volkswagen", "Yamaha"];

export function FormVeiculo({ v, privado, modeloMensagem }: { v?: Veiculo; privado?: DadosPrivados; modeloMensagem: string }) {
  const [opcionais, setOpcionais] = useState(v?.opcionais.join("\n") ?? "");
  const linhas = opcionais.split("\n").map((s) => s.trim());
  const alternar = (o: string) => setOpcionais((linhas.includes(o) ? linhas.filter((l) => l !== o) : [...linhas, o]).filter(Boolean).join("\n"));
  const ano = new Date().getFullYear();
  return (
    <>
      <Formulario className="formulario" acao={acaoSalvarVeiculo.bind(null, v?.id ?? null)} botao={v ? "Salvar alterações" : "Cadastrar veículo"} extra={<Link className="secundario" href="/admin">Cancelar</Link>}>
        <fieldset><legend>Fotos</legend><p className="ajuda">A primeira foto é a capa do anúncio. Prefira fotos na horizontal.</p><Fotos nome="fotos" iniciais={v?.fotos ?? []} /></fieldset>
        <fieldset><legend>Veículo</legend><div className="campos">
          <Campo nome="marca" rotulo="Marca" defaultValue={v?.marca} list="marcas" autoComplete="off" /><datalist id="marcas">{MARCAS.map((m) => <option key={m} value={m} />)}</datalist>
          <Campo nome="modelo" rotulo="Modelo" defaultValue={v?.modelo} autoComplete="off" />
          <Campo nome="versao" rotulo="Versão" ajuda="Exemplo: Longitude 1.3 Turbo" defaultValue={v?.versao} largo autoComplete="off" />
          <Campo nome="anoFabricacao" rotulo="Ano de fabricação" inputMode="numeric" maxLength={4} defaultValue={v?.anoFabricacao ?? ano} />
          <Campo nome="anoModelo" rotulo="Ano do modelo" inputMode="numeric" maxLength={4} defaultValue={v?.anoModelo ?? ano} />
          <Campo nome="preco" rotulo="Preço (R$)" ajuda="Deixe vazio para mostrar “Sob consulta”." inputMode="decimal" defaultValue={valorCampo(v?.preco)} />
          <Campo nome="km" rotulo="Quilometragem" inputMode="numeric" defaultValue={v ? v.km.toLocaleString("pt-BR") : ""} />
        </div></fieldset>
        <fieldset><legend>Ficha</legend><div className="campos">
          <Escolha nome="cambio" rotulo="Câmbio" opcoes={CAMBIOS} defaultValue={v?.cambio} /><Escolha nome="combustivel" rotulo="Combustível" opcoes={COMBUSTIVEIS} defaultValue={v?.combustivel} />
          <Escolha nome="carroceria" rotulo="Tipo" opcoes={CARROCERIAS} defaultValue={v?.carroceria} /><Campo nome="cor" rotulo="Cor" defaultValue={v?.cor} />
          <Campo nome="portas" rotulo="Portas" inputMode="numeric" maxLength={1} defaultValue={v?.portas ?? ""} /><Campo nome="finalPlaca" rotulo="Final da placa" inputMode="numeric" maxLength={1} defaultValue={v?.finalPlaca} />
        </div></fieldset>
        <fieldset><legend>Opcionais e descrição</legend>
          <div className="fichas">{COMUNS.map((o) => <button type="button" key={o} aria-pressed={linhas.includes(o)} onClick={() => alternar(o)}>{o}</button>)}</div>
          <div className="campos"><Area nome="opcionais" rotulo="Lista de opcionais" ajuda="Um por linha." value={opcionais} onChange={(e) => setOpcionais(e.target.value)} rows={6} />
            <Area nome="descricao" rotulo="Descrição" defaultValue={v?.descricao} rows={5} /></div>
        </fieldset>
        <fieldset><legend>Publicação</legend><div className="campos">
          <Escolha nome="status" rotulo="Situação" opcoes={STATUS.map((s) => [s, NOME_STATUS[s]] as const)} defaultValue={v?.status ?? "disponivel"} ajuda="Rascunho não aparece no site." />
          <Area nome="mensagem" rotulo="Mensagem de WhatsApp só deste veículo (opcional)" defaultValue={v?.mensagem} placeholder={modeloMensagem} ajuda="Vazio usa a mensagem padrão, definida em Ajustes. Você pode usar {veiculo}, {preco}, {ano} e {link}." />
        </div><Chave nome="destaque" rotulo="Mostrar nos destaques da página inicial" ligado={v?.destaque ?? false} /></fieldset>
        <Privado d={privado} />
      </Formulario>
      {v && <div className="perigo"><p>Excluir apaga o anúncio, as fotos, os custos, os documentos e as observações, sem volta. Se o carro foi vendido, prefira mudar a situação.</p><Confirmar acao={acaoExcluir.bind(null, v.id)} rotulo="Excluir veículo" confirma="Excluir de vez" /></div>}
    </>
  );
}
