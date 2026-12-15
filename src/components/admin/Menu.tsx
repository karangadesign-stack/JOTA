"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icone } from "@/components/Icone";
const ITENS = [["/admin", "Veículos", "carro"], ["/admin/ajustes/contato", "Ajustes", "ajustes"], ["/admin/conta", "Conta", "conta"]] as const;
export function Menu() {
  const p = usePathname();
  const ativo = (h: string) => (h === "/admin" ? p === h || p.startsWith("/admin/veiculos") : h.includes("ajustes") ? p.startsWith("/admin/ajustes") : p === h);
  return <nav className="menu" aria-label="Painel"><img src="/brand/logo-escuro.svg" alt="Jota Auto" width={180} height={55} />
    {ITENS.map(([h, n, i]) => <Link key={h} href={h} aria-current={ativo(h) ? "page" : undefined}><Icone nome={i} />{n}</Link>)}
    <a href="/" target="_blank"><Icone nome="site" />Ver site</a></nav>;
}
