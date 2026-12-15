"use client";
import { useOptimistic, useTransition } from "react";
import { acaoStatus } from "@/app/admin/acoes";
import { NOME_STATUS, STATUS, type Status } from "@/lib/tipos";
export function MudarStatus({ id, status, nome }: { id: string; status: Status; nome: string }) {
  const [valor, setValor] = useOptimistic(status);
  const [, iniciar] = useTransition();
  return (
    <select className="mudar-status" data-status={valor} aria-label={`Situação: ${nome}`} value={valor}
      onChange={(e) => { const s = e.target.value as Status; iniciar(async () => { setValor(s); await acaoStatus(id, s); }); }}>
      {STATUS.map((s) => <option key={s} value={s}>{NOME_STATUS[s]}</option>)}
    </select>
  );
}
