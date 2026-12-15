"use client";
import { createContext, startTransition, useActionState, useContext, useEffect, useRef, type ReactNode } from "react";
import type { Retorno } from "@/app/admin/acoes";

const Erros = createContext<Record<string, string>>({});

/** Envia sem deixar o React limpar o formulário, para ninguém perder o que digitou se houver erro. */
export function Formulario({ acao, botao, enviando = "Salvando…", children, extra, className }: {
  acao: (r: Retorno, f: FormData) => Promise<Retorno>; botao: string; enviando?: string; children: ReactNode; extra?: ReactNode; className?: string;
}) {
  const [r, enviar, ocupado] = useActionState(acao, null);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (r?.campos) form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [r]);
  return (
    <form ref={form} className={className} noValidate onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => enviar(f)); }}>
      <Erros value={r?.campos ?? {}}>{children}</Erros>
      <div className="acoes"><button className="principal" disabled={ocupado}>{ocupado ? enviando : botao}</button>{extra}
        <p role="status" className={r?.erro ? "msg-erro" : "msg-ok"}>{!ocupado && (r?.erro ?? r?.ok)}</p></div>
    </form>
  );
}

type Base = { nome: string; rotulo: string; ajuda?: ReactNode; largo?: boolean };
function Moldura({ nome, rotulo, ajuda, largo, children }: Base & { children: ReactNode }) {
  const erro = useContext(Erros)[nome];
  return <div className="campo" data-largo={largo}><label htmlFor={nome}>{rotulo}</label>{children}{erro ? <p className="erro-campo" id={`${nome}-ajuda`}>{erro}</p> : ajuda && <p className="ajuda" id={`${nome}-ajuda`}>{ajuda}</p>}</div>;
}
const useAria = (nome: string) => ({ id: nome, name: nome, "aria-invalid": !!useContext(Erros)[nome] || undefined, "aria-describedby": `${nome}-ajuda` });

export function Campo({ nome, rotulo, ajuda, largo, ...p }: Base & React.ComponentProps<"input">) {
  return <Moldura {...{ nome, rotulo, ajuda, largo }}><input {...useAria(nome)} {...p} /></Moldura>;
}
export function Area({ nome, rotulo, ajuda, ...p }: Base & React.ComponentProps<"textarea">) {
  return <Moldura {...{ nome, rotulo, ajuda }} largo><textarea rows={4} {...useAria(nome)} {...p} /></Moldura>;
}
export function Escolha({ nome, rotulo, ajuda, largo, opcoes, ...p }: Base & { opcoes: readonly (string | readonly [string, string])[] } & React.ComponentProps<"select">) {
  return <Moldura {...{ nome, rotulo, ajuda, largo }}><select {...useAria(nome)} {...p}>{opcoes.map((o) => { const [v, t] = typeof o === "string" ? [o, o] : o; return <option key={v} value={v}>{t}</option>; })}</select></Moldura>;
}
export function Chave({ nome, rotulo, ajuda, ligado }: { nome: string; rotulo: string; ajuda?: string; ligado: boolean }) {
  return <label className="chave"><input type="checkbox" name={nome} defaultChecked={ligado} /><span>{rotulo}{ajuda && <small>{ajuda}</small>}</span></label>;
}
