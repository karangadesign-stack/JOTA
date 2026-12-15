"use client";
import { useState, useTransition } from "react";
export function Confirmar({ acao, rotulo, confirma }: { acao: () => Promise<void>; rotulo: string; confirma: string }) {
  const [certeza, setCerteza] = useState(false);
  const [ocupado, iniciar] = useTransition();
  if (!certeza) return <button type="button" className="secundario" onClick={() => setCerteza(true)}>{rotulo}</button>;
  return <span className="confirmar"><button type="button" className="excluir" autoFocus disabled={ocupado} onClick={() => iniciar(acao)}>{ocupado ? "Excluindo…" : confirma}</button><button type="button" className="secundario" disabled={ocupado} onClick={() => setCerteza(false)}>Cancelar</button></span>;
}
